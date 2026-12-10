import { useState } from "react";
import { AlertTriangle, ArrowLeft, PlayCircle, ShieldAlert } from "lucide-react";

interface PreTestWarningStepProps {
  participantName: string;
  paketName: string;
  durationMinutes: number;
  totalQuestions: number;
  onBack: () => void;
  onStartExam: () => void;
}

export function PreTestWarningStep({
  participantName,
  paketName,
  durationMinutes,
  totalQuestions,
  onBack,
  onStartExam,
}: PreTestWarningStepProps) {
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <section className="card">
      <div className="card-header">
        <div className="icon-pill icon-pill-warning">
          <ShieldAlert size={22} />
        </div>
        <div>
          <span className="step-tag">Persiapan Tes Online</span>
          <h2 className="card-title">Tata Tertib &amp; Peringatan Penting</h2>
          <p className="card-subtitle">
            Halo <strong>{participantName}</strong>, Anda akan mengikuti tes
            untuk paket <strong>{paketName}</strong>. Harap baca ketentuan di
            bawah ini sebelum memulai.
          </p>
        </div>
      </div>

      <div className="warning-box">
        <div className="warning-box-title">
          <AlertTriangle size={20} />
          <span>Peringatan Anti-Kecurangan</span>
        </div>
        <ul className="warning-list">
          <li>
            Tes terdiri dari <strong>{totalQuestions} soal pilihan ganda</strong>{" "}
            berbasis teks dengan waktu pengerjaan{" "}
            <strong>{durationMinutes} menit</strong> (poin 2 per soal benar,
            nilai maksimum 100).
          </li>
          <li>
            Selama tes berlangsung, peserta{" "}
            <strong>
              dilarang membuka aplikasi lain, berpindah tab atau jendela
              browser, menyalin soal, maupun melakukan tindakan kecurangan
              lainnya
            </strong>
            .
          </li>
          <li>
            Jangan me-refresh atau menutup halaman browser sebelum menekan
            tombol <strong>Selesai &amp; Kirim Jawaban</strong>.
          </li>
          <li>
            Jika sistem mendeteksi pelanggaran atau aktivitas di luar halaman
            tes,{" "}
            <strong>
              notifikasi peringatan akan muncul, seluruh jawaban Anda akan
              dihapus, dan Anda harus mengulang tes dari soal nomor 1
            </strong>
            .
          </li>
        </ul>
      </div>

      <label
        className={`consent-checkbox ${acknowledged ? "is-checked" : ""}`}
      >
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(e) => setAcknowledged(e.target.checked)}
        />
        <span>
          Saya memahami tata tertib di atas dan siap mengerjakan tes secara
          jujur tanpa membuka aplikasi atau halaman lain.
        </span>
      </label>

      <div className="card-actions">
        <button type="button" className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={18} />
          <span>Periksa Data Kembali</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={!acknowledged}
          onClick={onStartExam}
        >
          <PlayCircle size={18} />
          <span>Mulai Tes Sekarang</span>
        </button>
      </div>
    </section>
  );
}
