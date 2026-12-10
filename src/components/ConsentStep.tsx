import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  Layers,
  ShieldCheck,
} from "lucide-react";
import type { PaketPelatihanOption } from "../types/exam";
import { PaketCombobox, type ComboboxOption } from "./PaketCombobox";

interface ConsentStepProps {
  pakets: PaketPelatihanOption[];
  paketLoading: boolean;
  selectedPaketId: string;
  onSelectPaket: (paketId: string) => void;
  selectedProgramId: string;
  onSelectProgram: (programId: string) => void;
  agreed: boolean;
  onToggleAgree: (agreed: boolean) => void;
  onNext: () => void;
}

function formatSchedule(iso: string | null): string {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function ConsentStep({
  pakets,
  paketLoading,
  selectedPaketId,
  onSelectPaket,
  selectedProgramId,
  onSelectProgram,
  agreed,
  onToggleAgree,
  onNext,
}: ConsentStepProps) {
  const selectedPaket =
    pakets.find((p) => p.id === selectedPaketId) ?? null;

  const comboboxOptions: ComboboxOption[] = pakets.map((p) => ({
    value: p.id,
    label: p.namaPaket,
    meta: `Durasi ${p.durasiMenit} menit • ${
      p.statusTes === "DIBUKA"
        ? "Tes Dibuka"
        : p.statusTes === "BELUM_DIBUKA"
          ? "Belum Dibuka"
          : "Tes Ditutup"
    }`,
  }));

  const programOptions: ComboboxOption[] = (selectedPaket?.programs ?? []).map(
    (prog) => ({
      value: prog.id,
      label: prog.namaProgram,
      meta: prog.lokasi ?? undefined,
    })
  );

  const isScheduleOpen = selectedPaket
    ? selectedPaket.statusTes === "DIBUKA"
    : false;
  const hasQuestions = selectedPaket ? selectedPaket.hasQuestions : false;
  const needsProgram = (selectedPaket?.programs.length ?? 0) > 0;
  const hasProgramSelected = needsProgram ? Boolean(selectedProgramId) : true;

  const canProceed = Boolean(
    selectedPaket &&
      isScheduleOpen &&
      hasQuestions &&
      hasProgramSelected &&
      agreed
  );

  return (
    <section className="card">
      <div className="card-header">
        <div className="icon-pill">
          <ShieldCheck size={22} />
        </div>
        <div>
          <h2 className="card-title">
            Pemilihan Paket Pelatihan &amp; Persetujuan Data
          </h2>
        </div>
      </div>

      {/* Pemilihan Paket Pelatihan (di atas teks consent) */}
      <div className="paket-selector-box">
        <div className="paket-selector-header">
          <Layers size={18} />
          <label htmlFor="paket-combobox">
            Pilih Paket Pelatihan yang Diikuti{" "}
            <span className="required">*</span>
          </label>
        </div>
        <p className="field-desc">
          Ketik untuk mencari nama paket pelatihan atau batch yang tersedia.
        </p>

        <PaketCombobox
          value={selectedPaketId}
          onChange={onSelectPaket}
          options={comboboxOptions}
          loading={paketLoading}
          placeholder={
            !paketLoading && pakets.length === 0
              ? "Belum ada paket pelatihan yang aktif"
              : "Cari dan pilih paket pelatihan..."
          }
        />

        {!paketLoading && pakets.length === 0 && (
          <div className="alert alert-warning" role="alert">
            <AlertTriangle size={18} className="alert-icon" />
            <div>
              <strong>Belum Ada Paket Pelatihan Aktif</strong>
              <p>
                Saat ini belum ada paket pelatihan yang diaktifkan untuk tes
                online. Silakan hubungi panitia BPVP Banda Aceh.
              </p>
            </div>
          </div>
        )}

        {selectedPaket && needsProgram && (
          <div className="program-selector-sub">
            <div className="paket-selector-header">
              <Layers size={18} />
              <label>
                Pilih Program Pelatihan yang Diikuti{" "}
                <span className="required">*</span>
              </label>
            </div>
            <p className="field-desc">
              Pilih program pelatihan sesuai pendaftaran Anda pada paket ini.
            </p>
            <PaketCombobox
              value={selectedProgramId}
              onChange={onSelectProgram}
              options={programOptions}
              placeholder="Cari dan pilih program pelatihan..."
            />
          </div>
        )}

        {selectedPaket && (
          <div className="paket-info-strip">
            <div className="paket-info-item">
              <CalendarClock size={16} />
              <span>
                Durasi Tes: <strong>{selectedPaket.durasiMenit} menit</strong>
              </span>
            </div>
            <div className="paket-info-item">
              <span>
                Jumlah Soal:{" "}
                <strong>
                  {selectedPaket.hasQuestions
                    ? `${selectedPaket.totalSoal} soal`
                    : "Masih kosong (0 soal)"}
                </strong>
              </span>
            </div>
            {(selectedPaket.waktuMulai || selectedPaket.waktuSelesai) && (
              <div className="paket-info-item">
                <span>
                  Jadwal:{" "}
                  <strong>
                    {formatSchedule(selectedPaket.waktuMulai)} –{" "}
                    {formatSchedule(selectedPaket.waktuSelesai)}
                  </strong>
                </span>
              </div>
            )}
          </div>
        )}

        {selectedPaket && !hasQuestions && (
          <div className="alert alert-warning" role="alert">
            <AlertTriangle size={18} className="alert-icon" />
            <div>
              <strong>Soal Masih Kosong</strong>
              <p>
                Paket pelatihan ini sudah aktif, namun soal tes belum tersedia.
                Silakan pilih paket lain atau hubungi panitia.
              </p>
            </div>
          </div>
        )}

        {selectedPaket && !isScheduleOpen && (
          <div className="alert alert-warning" role="alert">
            <AlertTriangle size={18} className="alert-icon" />
            <div>
              <strong>
                {selectedPaket.statusTes === "BELUM_DIBUKA"
                  ? "Tes Belum Dibuka"
                  : "Tes Sudah Ditutup"}
              </strong>
              <p>
                Saat ini tes untuk paket pelatihan ini tidak dalam jadwal aktif.
                Silakan pilih paket pelatihan lain atau hubungi panitia.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Teks Consent */}
      <div className="consent-box">
        <p>
          Dengan ini, saya menyatakan bahwa saya memahami dan menyetujui bahwa
          data pribadi yang saya berikan melalui formulir ini, termasuk namun
          tidak terbatas pada nama, alamat email, nomor telepon, jenis kelamin,
          pendidikan, dan usia, akan dikumpulkan dan digunakan oleh{" "}
          <strong>
            Balai Pelatihan Vokasi dan Produktivitas Banda Aceh
          </strong>{" "}
          untuk keperluan:
        </p>
        <ul>
          <li>Proses pendaftaran dan administrasi pelatihan</li>
          <li>Komunikasi terkait kegiatan pelatihan</li>
          <li>Verifikasi kelayakan peserta sesuai persyaratan program</li>
        </ul>

        <p className="consent-subtitle">Saya juga memahami bahwa:</p>
        <ul>
          <li>
            Data pribadi saya akan disimpan secara aman dan hanya digunakan untuk
            tujuan yang telah disebutkan di atas.
          </li>
          <li>
            Data tersebut tidak akan dibagikan kepada pihak ketiga tanpa
            persetujuan tertulis dari saya, kecuali diwajibkan oleh peraturan
            perundang-undangan yang berlaku.
          </li>
          <li>
            Saya memiliki hak untuk menolak memberikan data pribadi, serta hak
            untuk meminta akses, koreksi, atau penghapusan data yang telah saya
            berikan dengan menghubungi pihak penyelenggara melalui alamat email
            resmi:{" "}
            <a
              href="mailto:bpvpbandaaceh@kemnaker.go.id"
              className="text-link"
            >
              bpvpbandaaceh@kemnaker.go.id
            </a>
            .
          </li>
          <li>
            Data akan disimpan selama periode pelatihan berlangsung dan maksimal
            1 (satu) tahun setelahnya, kecuali terdapat kewajiban hukum untuk
            penyimpanan lebih lanjut.
          </li>
        </ul>

        <p className="consent-closing">
          Dengan memilih opsi “Setuju” di bawah ini, saya menyatakan bahwa saya
          telah membaca, memahami, dan menyetujui ketentuan penggunaan data
          pribadi sebagaimana dijelaskan di atas.
        </p>
      </div>

      <label className={`consent-checkbox ${agreed ? "is-checked" : ""}`}>
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => onToggleAgree(e.target.checked)}
        />
        <span>
          <strong>Setuju</strong> — Saya telah membaca, memahami, dan
          menyetujui ketentuan penggunaan data pribadi di atas.
        </span>
      </label>

      <div className="card-actions is-end">
        <button
          type="button"
          className="btn btn-primary"
          disabled={!canProceed}
          onClick={onNext}
        >
          <span>Lanjut</span>
          <ChevronRight size={18} />
        </button>
      </div>
    </section>
  );
}
