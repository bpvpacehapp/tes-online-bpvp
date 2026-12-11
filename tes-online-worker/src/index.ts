interface WorkerEnv extends Env {
  ADMIN_API_KEY?: string;
  PUBLIC_API_KEY?: string;
  ALLOWED_ORIGIN?: string;
  SIMPEL_SUBMIT_URL?: string;
  SIMPEL_API_KEY?: string;
}

interface ProgramItem {
  id: string;
  programId: string;
  namaProgram: string;
  kelas: number;
  lokasi: string | null;
}

interface PaketConfigItem {
  id: string;
  namaPaket: string;
  tahun: number;
  batch: number;
  isActive: boolean;
  durasiMenit: number;
  waktuMulai: string | null;
  waktuSelesai: string | null;
  totalSoal: number;
  hasQuestions: boolean;
  programs: ProgramItem[];
}

interface StoredQuestion {
  id: number;
  number: number;
  question: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: string;
}

interface SubmittedAnswer {
  no: number;
  idSoal: number;
  jawaban: string | null;
  benar?: boolean;
  poin?: number;
}

interface SubmitPayload {
  startedAt?: string;
  submittedAt?: string;
  paketPelatihan?: {
    id?: string;
    namaPaket?: string;
  };
  programPelatihan?: {
    id?: string;
    namaProgram?: string;
  } | null;
  consent?: {
    agreed?: boolean;
    agreedAt?: string | null;
  };
  peserta?: {
    nik?: string;
    namaLengkap?: string;
    jenisKelamin?: string;
    tempatLahir?: string;
    tanggalLahir?: string;
    alamat?: string;
    nomorWhatsapp?: string;
    emailSiapKerja?: string;
    kodePendaftaranSiapKerja?: string;
    pendidikanTerakhir?: string;
    sedangMenempuhPendidikan?: string;
  };
  hasilTes?: {
    totalSoal?: number;
    dijawab?: number;
    benar?: number;
    salah?: number;
    tidakDijawab?: number;
    nilaiAkhir?: number;
  };
  jawaban?: SubmittedAnswer[];
}

const KV_PAKETS_KEY = "pakets:active";
const kvQuestionsKey = (paketId: string) => `questions:${paketId}`;

function corsHeaders(env: WorkerEnv): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN?.trim() || "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, x-api-key, Authorization",
  };
}

function jsonResponse(
  data: unknown,
  status: number,
  env: WorkerEnv
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders(env),
    },
  });
}

function verifyApiKey(request: Request, expectedKey?: string): boolean {
  const secret = expectedKey?.trim();
  if (!secret) return true;
  const headerKey = request.headers.get("x-api-key")?.trim() || "";
  const authHeader = request.headers.get("authorization")?.trim() || "";
  const bearerKey = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";
  const provided = headerKey || bearerKey;
  return provided.length > 0 && provided === secret;
}

async function readPaketsFromKv(kv: KVNamespace): Promise<PaketConfigItem[]> {
  const raw = await kv.get(KV_PAKETS_KEY, "json");
  return Array.isArray(raw) ? (raw as PaketConfigItem[]) : [];
}

export default {
  async fetch(
    request: Request,
    env: WorkerEnv,
    ctx: ExecutionContext
  ): Promise<Response> {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders(env) });
    }

    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";

    try {
      // 1. PUBLIC: Daftar paket aktif (+ program + jadwal) dari KV
      if (path === "/api/pakets" && request.method === "GET") {
        if (!verifyApiKey(request, env.PUBLIC_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const pakets = await readPaketsFromKv(env.BankSoal_KV);
        const activePakets = pakets.filter((p) => p.isActive);
        return jsonResponse(
          { success: true, total: activePakets.length, data: activePakets },
          200,
          env
        );
      }

      // 2. PUBLIC: Ambil soal per paket dari KV (tanpa correctAnswer)
      if (path === "/api/questions" && request.method === "GET") {
        if (!verifyApiKey(request, env.PUBLIC_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const paketId = url.searchParams.get("paketId")?.trim();
        if (!paketId) {
          return jsonResponse(
            { success: false, message: "Parameter paketId wajib diisi." },
            400,
            env
          );
        }
        const raw = await env.BankSoal_KV.get(kvQuestionsKey(paketId), "json");
        const questions = Array.isArray(raw) ? (raw as StoredQuestion[]) : [];
        const publicQuestions = questions.map((q) => ({
          id: q.id,
          number: q.number,
          question: q.question,
          options: q.options,
        }));
        return jsonResponse(
          { success: true, data: publicQuestions },
          200,
          env
        );
      }

      // 3. PUBLIC: Submit 1x request hasil tes -> Grade di Worker -> Simpan ke D1
      if (path === "/api/submit" && request.method === "POST") {
        if (!verifyApiKey(request, env.PUBLIC_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const body = (await request.json()) as SubmitPayload;
        const paketId = body.paketPelatihan?.id?.trim();
        const peserta = body.peserta;

        if (!paketId || !peserta?.nik || !peserta?.namaLengkap) {
          return jsonResponse(
            {
              success: false,
              message: "Data paket atau biodata peserta tidak lengkap.",
            },
            400,
            env
          );
        }

        const rawQuestions = await env.BankSoal_KV.get(
          kvQuestionsKey(paketId),
          "json"
        );
        const storedQuestions = Array.isArray(rawQuestions)
          ? (rawQuestions as StoredQuestion[])
          : [];
        const submittedAnswers = Array.isArray(body.jawaban) ? body.jawaban : [];

        let totalSoal = body.hasilTes?.totalSoal ?? submittedAnswers.length;
        let dijawab = body.hasilTes?.dijawab ?? 0;
        let benar = body.hasilTes?.benar ?? 0;
        let salah = body.hasilTes?.salah ?? 0;
        let tidakDijawab = body.hasilTes?.tidakDijawab ?? 0;
        let nilaiAkhir = body.hasilTes?.nilaiAkhir ?? 0;
        let gradedDetails: SubmittedAnswer[] = submittedAnswers;

        // Grading ulang secara aman menggunakan kunci jawaban di KV (skala 0-100%)
        if (storedQuestions.length > 0) {
          const answerMap = new Map<number, string | null>();
          for (const item of submittedAnswers) {
            answerMap.set(item.no || item.idSoal, item.jawaban ?? null);
          }

          totalSoal = storedQuestions.length;
          const pointsPerQuestion = Number((100 / totalSoal).toFixed(2));

          gradedDetails = storedQuestions.map((q) => {
            const selected = answerMap.get(q.number) ?? answerMap.get(q.id) ?? null;
            const isCorrect =
              selected !== null &&
              selected.toUpperCase() === q.correctAnswer.toUpperCase();
            return {
              no: q.number,
              idSoal: q.id,
              jawaban: selected,
              benar: isCorrect,
              poin: isCorrect ? pointsPerQuestion : 0,
            };
          });

          dijawab = gradedDetails.filter((d) => d.jawaban !== null).length;
          benar = gradedDetails.filter((d) => d.benar).length;
          salah = gradedDetails.filter(
            (d) => d.jawaban !== null && !d.benar
          ).length;
          tidakDijawab = totalSoal - dijawab;
          nilaiAkhir = Math.round((benar / totalSoal) * 100);
        }

        const submissionId = crypto.randomUUID();
        const submittedAt = body.submittedAt || new Date().toISOString();
        const startedAt = body.startedAt || submittedAt;
        const menempuhPendidikan = String(
          peserta.sedangMenempuhPendidikan || ""
        )
          .toLowerCase()
          .startsWith("ya")
          ? 1
          : 0;

        await env.bpvp_tes_online
          .prepare(
            `INSERT INTO submissions (
              id, paket_pelatihan_id, paket_pelatihan_nama,
              program_pelatihan_id, program_pelatihan_nama,
              nik, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir,
              alamat, nomor_whatsapp, email_siap_kerja, kode_pendaftaran_siap_kerja,
              pendidikan_terakhir, sedang_menempuh_pendidikan, menempuh_pendidikan,
              consent_agreed, consent_agreed_at,
              total_soal, dijawab, benar, salah, tidak_dijawab, nilai_akhir,
              jawaban_json, synced_to_simpel, started_at, submitted_at
            ) VALUES (
              ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
            )`
          )
          .bind(
            submissionId,
            paketId,
            body.paketPelatihan?.namaPaket || "-",
            body.programPelatihan?.id ?? null,
            body.programPelatihan?.namaProgram ?? null,
            peserta.nik,
            peserta.namaLengkap,
            peserta.jenisKelamin || "-",
            peserta.tempatLahir || "-",
            peserta.tanggalLahir || "-",
            peserta.alamat || "-",
            peserta.nomorWhatsapp || "-",
            peserta.emailSiapKerja || "-",
            peserta.kodePendaftaranSiapKerja || "-",
            peserta.pendidikanTerakhir || "-",
            peserta.sedangMenempuhPendidikan || "-",
            menempuhPendidikan,
            body.consent?.agreed ? 1 : 0,
            body.consent?.agreedAt ?? null,
            totalSoal,
            dijawab,
            benar,
            salah,
            tidakDijawab,
            nilaiAkhir,
            JSON.stringify(gradedDetails),
            0,
            startedAt,
            submittedAt
          )
          .run();

        // Opsional: teruskan juga ke SIMPEL secara asinkron jika SIMPEL_SUBMIT_URL diset
        if (env.SIMPEL_SUBMIT_URL?.trim()) {
          ctx.waitUntil(
            (async () => {
              try {
                const res = await fetch(env.SIMPEL_SUBMIT_URL!.trim(), {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                    ...(env.SIMPEL_API_KEY
                      ? { "x-api-key": env.SIMPEL_API_KEY }
                      : {}),
                  },
                  body: JSON.stringify({
                    ...body,
                    hasilTes: {
                      totalSoal,
                      dijawab,
                      benar,
                      salah,
                      tidakDijawab,
                      nilaiAkhir,
                    },
                    jawaban: gradedDetails,
                    submittedAt,
                  }),
                });
                if (res.ok) {
                  await env.bpvp_tes_online
                    .prepare(
                      "UPDATE submissions SET synced_to_simpel = 1 WHERE id = ?"
                    )
                    .bind(submissionId)
                    .run();
                }
              } catch {
                // Abaikan jika SIMPEL sedang offline; data tetap aman di D1
              }
            })()
          );
        }

        return jsonResponse({ success: true, id: submissionId }, 201, env);
      }

      // 4. ADMIN (SIMPEL -> Worker KV): Sinkronisasi paket, program, jadwal, status aktif
      if (path === "/api/admin/config" && request.method === "PUT") {
        if (!verifyApiKey(request, env.ADMIN_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const body = (await request.json()) as {
          paketPelatihanId?: string;
          namaPaket?: string;
          tahun?: number;
          batch?: number;
          isActive?: boolean;
          durasiMenit?: number;
          waktuMulai?: string | null;
          waktuSelesai?: string | null;
          totalSoal?: number;
          programs?: ProgramItem[];
        };

        const paketId = body.paketPelatihanId?.trim();
        if (!paketId) {
          return jsonResponse(
            { success: false, message: "paketPelatihanId wajib diisi." },
            400,
            env
          );
        }

        const pakets = await readPaketsFromKv(env.BankSoal_KV);
        const existingIdx = pakets.findIndex((p) => p.id === paketId);
        const existing = existingIdx >= 0 ? pakets[existingIdx] : null;
        const totalSoal =
          typeof body.totalSoal === "number"
            ? body.totalSoal
            : (existing?.totalSoal ?? 0);

        const nextItem: PaketConfigItem = {
          id: paketId,
          namaPaket: body.namaPaket ?? existing?.namaPaket ?? paketId,
          tahun: body.tahun ?? existing?.tahun ?? 2026,
          batch: body.batch ?? existing?.batch ?? 1,
          isActive:
            typeof body.isActive === "boolean"
              ? body.isActive
              : (existing?.isActive ?? false),
          durasiMenit:
            typeof body.durasiMenit === "number" && body.durasiMenit > 0
              ? body.durasiMenit
              : (existing?.durasiMenit ?? 60),
          waktuMulai:
            body.waktuMulai !== undefined
              ? body.waktuMulai
              : (existing?.waktuMulai ?? null),
          waktuSelesai:
            body.waktuSelesai !== undefined
              ? body.waktuSelesai
              : (existing?.waktuSelesai ?? null),
          totalSoal,
          hasQuestions: totalSoal > 0,
          programs: Array.isArray(body.programs)
            ? body.programs
            : (existing?.programs ?? []),
        };

        if (existingIdx >= 0) {
          pakets[existingIdx] = nextItem;
        } else {
          pakets.unshift(nextItem);
        }

        await env.BankSoal_KV.put(KV_PAKETS_KEY, JSON.stringify(pakets));
        return jsonResponse({ success: true, data: nextItem }, 200, env);
      }

      // 5. ADMIN (SIMPEL -> Worker KV): Sinkronisasi JSON bank soal per paket
      if (path === "/api/admin/sync-questions" && request.method === "PUT") {
        if (!verifyApiKey(request, env.ADMIN_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const body = (await request.json()) as {
          paketPelatihanId?: string;
          questions?: StoredQuestion[];
        };
        const paketId = body.paketPelatihanId?.trim();
        const questions = Array.isArray(body.questions) ? body.questions : [];
        if (!paketId) {
          return jsonResponse(
            { success: false, message: "paketPelatihanId wajib diisi." },
            400,
            env
          );
        }

        await env.BankSoal_KV.put(
          kvQuestionsKey(paketId),
          JSON.stringify(questions)
        );

        // Update totalSoal & hasQuestions pada daftar paket di KV
        const pakets = await readPaketsFromKv(env.BankSoal_KV);
        const idx = pakets.findIndex((p) => p.id === paketId);
        if (idx >= 0) {
          pakets[idx] = {
            ...pakets[idx],
            totalSoal: questions.length,
            hasQuestions: questions.length > 0,
          };
          await env.BankSoal_KV.put(KV_PAKETS_KEY, JSON.stringify(pakets));
        }

        return jsonResponse(
          { success: true, total: questions.length },
          200,
          env
        );
      }

      // 6. ADMIN (SIMPEL <- Worker D1): Ambil data peserta & nilai per paket
      if (path === "/api/admin/participants" && request.method === "GET") {
        if (!verifyApiKey(request, env.ADMIN_API_KEY)) {
          return jsonResponse(
            { success: false, message: "Unauthorized" },
            401,
            env
          );
        }
        const paketId = url.searchParams.get("paketId")?.trim();
        if (!paketId) {
          return jsonResponse(
            { success: false, message: "Parameter paketId wajib diisi." },
            400,
            env
          );
        }

        const { results } = await env.bpvp_tes_online
          .prepare(
            `SELECT * FROM submissions
             WHERE paket_pelatihan_id = ? AND deleted_at IS NULL
             ORDER BY submitted_at DESC`
          )
          .bind(paketId)
          .all();

        return jsonResponse({ success: true, data: results ?? [] }, 200, env);
      }

      return jsonResponse(
        {
          success: true,
          service: "tes-online-worker",
          endpoints: [
            "GET /api/pakets",
            "GET /api/questions?paketId=...",
            "POST /api/submit",
            "PUT /api/admin/config",
            "PUT /api/admin/sync-questions",
            "GET /api/admin/participants?paketId=...",
          ],
        },
        200,
        env
      );
    } catch (error) {
      console.error("[WORKER ERROR]", error);
      return jsonResponse(
        { success: false, message: "Terjadi kesalahan pada server Worker." },
        500,
        env
      );
    }
  },
} satisfies ExportedHandler<WorkerEnv>;
