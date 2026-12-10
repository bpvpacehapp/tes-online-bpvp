import { DUMMY_QUESTIONS } from "../data/questions";
import type { PaketPelatihanOption, Question } from "../types/exam";

const FALLBACK_PAKETS: PaketPelatihanOption[] = [
  {
    id: "sample-pbk-batch-1-2026",
    namaPaket: "Pelatihan Berbasis Kompetensi (PBK) - Batch I (2026)",
    tahun: 2026,
    batch: 1,
    durasiMenit: 60,
    waktuMulai: null,
    waktuSelesai: null,
    statusTes: "DIBUKA",
    totalSoal: DUMMY_QUESTIONS.length,
    hasQuestions: true,
    programs: [
      {
        id: "sample-prog-1",
        programId: "prog-1",
        namaProgram: "Junior Web Developer",
        kelas: 1,
        lokasi: "BPVP Banda Aceh",
      },
    ],
  },
  {
    id: "sample-pbk-batch-2-2026",
    namaPaket: "Pelatihan Berbasis Kompetensi (PBK) - Batch II (2026)",
    tahun: 2026,
    batch: 2,
    durasiMenit: 60,
    waktuMulai: null,
    waktuSelesai: null,
    statusTes: "DIBUKA",
    totalSoal: DUMMY_QUESTIONS.length,
    hasQuestions: true,
    programs: [
      {
        id: "sample-prog-2",
        programId: "prog-2",
        namaProgram: "Desain Grafis Muda",
        kelas: 1,
        lokasi: "BPVP Banda Aceh",
      },
    ],
  },
];

function computeTesStatus(
  waktuMulai: string | null,
  waktuSelesai: string | null
): "BELUM_DIBUKA" | "DIBUKA" | "DITUTUP" {
  const now = Date.now();
  if (waktuMulai) {
    const startMs = new Date(waktuMulai).getTime();
    if (!Number.isNaN(startMs) && now < startMs) return "BELUM_DIBUKA";
  }
  if (waktuSelesai) {
    const endMs = new Date(waktuSelesai).getTime();
    if (!Number.isNaN(endMs) && now > endMs) return "DITUTUP";
  }
  return "DIBUKA";
}

export interface FetchPaketResult {
  pakets: PaketPelatihanOption[];
  source: "api" | "fallback";
}

export async function fetchPaketPelatihanList(): Promise<FetchPaketResult> {
  const endpoint = import.meta.env.VITE_PAKET_API_URL as string | undefined;
  const apiKey = import.meta.env.VITE_EXTERNAL_API_KEY as string | undefined;

  if (!endpoint) {
    return { pakets: FALLBACK_PAKETS, source: "fallback" };
  }

  try {
    const headers: Record<string, string> = {};
    if (apiKey) {
      headers["x-api-key"] = apiKey;
    }
    const res = await fetch(endpoint, { headers });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      data?: Array<{
        id: string;
        namaPaket?: string;
        tahun?: number;
        batch?: number;
        durasiMenit?: number;
        totalSoal?: number;
        hasQuestions?: boolean;
        waktuMulai?: string | null;
        waktuSelesai?: string | null;
        tglMulaiTesTulis?: string | null;
        tglAkhirTesTulis?: string | null;
        jenisPelatihan?: { jenisPelatihan?: string };
        programs?: Array<{
          id: string;
          programId?: string;
          namaProgram?: string;
          kelas?: number;
          lokasi?: string | null;
        }>;
      }>;
    };

    const rawList = Array.isArray(json.data) ? json.data : [];
    const pakets: PaketPelatihanOption[] = rawList.map((item) => {
      const waktuMulai = item.waktuMulai ?? item.tglMulaiTesTulis ?? null;
      const waktuSelesai = item.waktuSelesai ?? item.tglAkhirTesTulis ?? null;
      const totalSoal =
        typeof item.totalSoal === "number" ? item.totalSoal : 0;
      const hasQuestions =
        typeof item.hasQuestions === "boolean"
          ? item.hasQuestions
          : totalSoal > 0;

      return {
        id: item.id,
        namaPaket:
          item.namaPaket ||
          `${item.jenisPelatihan?.jenisPelatihan ?? "Paket Pelatihan"} - Batch ${item.batch ?? 1} (${item.tahun ?? 2026})`,
        tahun: item.tahun ?? 2026,
        batch: item.batch ?? 1,
        durasiMenit:
          item.durasiMenit && item.durasiMenit > 0 ? item.durasiMenit : 60,
        waktuMulai,
        waktuSelesai,
        statusTes: computeTesStatus(waktuMulai, waktuSelesai),
        totalSoal,
        hasQuestions,
        programs: Array.isArray(item.programs)
          ? item.programs.map((pr) => ({
              id: pr.id,
              programId: pr.programId ?? pr.id,
              namaProgram: pr.namaProgram ?? "Program Pelatihan",
              kelas: pr.kelas ?? 1,
              lokasi: pr.lokasi ?? null,
            }))
          : [],
      };
    });

    return {
      pakets,
      source: "api",
    };
  } catch {
    return { pakets: [], source: "api" };
  }
}

export async function fetchQuestionsForPaket(
  paketId: string
): Promise<Question[]> {
  const endpoint = import.meta.env.VITE_QUESTIONS_API_URL as string | undefined;
  const apiKey = import.meta.env.VITE_EXTERNAL_API_KEY as string | undefined;
  if (!endpoint || !paketId) {
    return DUMMY_QUESTIONS;
  }

  try {
    const url = new URL(endpoint);
    url.searchParams.set("paketId", paketId);
    const headers: Record<string, string> = {};
    if (apiKey) {
      headers["x-api-key"] = apiKey;
    }
    const res = await fetch(url.toString(), { headers });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Question[] };
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}
