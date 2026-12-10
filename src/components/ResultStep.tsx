import { useState } from "react";
import {
  Award,
  CheckCircle2,
  Code2,
  Copy,
  RotateCcw,
} from "lucide-react";
import type { ExamSubmissionPayload } from "../types/exam";
import type { SubmitResponse } from "../utils/grading";

interface ResultStepProps {
  payload: ExamSubmissionPayload;
  submitResponse: SubmitResponse;
  onRestart: () => void;
}

export function ResultStep({
  payload,
  submitResponse,
  onRestart,
}: ResultStepProps) {
  const [showJson, setShowJson] = useState(false);
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(payload, null, 2);
  const sizeKb = (submitResponse.payloadSizeBytes / 1024).toFixed(2);

  const handleCopyJson = async () => {
    await navigator.clipboard.writeText(jsonString);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section className="card">
      <div className="result-hero">
        <div className="result-badge">
          <Award size={36} />
        </div>
        <span className="step-tag">Tes Selesai &amp; Dinilai Otomatis</span>
        <h2 className="result-score">{payload.hasilTes.nilaiAkhir}</h2>
        <p className="result-max">
          dari nilai maksimum {payload.hasilTes.nilaiMaksimum} (
          {payload.hasilTes.poinPerSoal} poin per soal benar)
        </p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-label">Total Soal</span>
          <strong className="stat-value">{payload.hasilTes.totalSoal}</strong>
        </div>
        <div className="stat-card is-success">
          <span className="stat-label">Benar</span>
          <strong className="stat-value">{payload.hasilTes.benar}</strong>
        </div>
        <div className="stat-card is-danger">
          <span className="stat-label">Salah</span>
          <strong className="stat-value">{payload.hasilTes.salah}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Tidak Dijawab</span>
          <strong className="stat-value">
            {payload.hasilTes.tidakDijawab}
          </strong>
        </div>
      </div>

      <div className="summary-box">
        <h3>Ringkasan Peserta &amp; Paket</h3>
        <dl className="summary-list">
          <div>
            <dt>Paket Pelatihan</dt>
            <dd>{payload.paketPelatihan.namaPaket}</dd>
          </div>
          <div>
            <dt>Nama Lengkap</dt>
            <dd>{payload.peserta.namaLengkap}</dd>
          </div>
          <div>
            <dt>NIK</dt>
            <dd>{payload.peserta.nik}</dd>
          </div>
          <div>
            <dt>Kode SiapKerja</dt>
            <dd>{payload.peserta.kodePendaftaranSiapKerja}</dd>
          </div>
          <div>
            <dt>Email SiapKerja</dt>
            <dd>{payload.peserta.emailSiapKerja}</dd>
          </div>
          <div>
            <dt>Menempuh Pendidikan</dt>
            <dd>
              {payload.peserta.sedangMenempuhPendidikan.startsWith("Ya")
                ? "Iya"
                : "Tidak"}
            </dd>
          </div>
        </dl>
      </div>

      <div className="alert alert-success">
        <CheckCircle2 size={20} className="alert-icon" />
        <div>
          <strong>Data Terkemas dalam 1 Request JSON ({sizeKb} KB)</strong>
          <p>
            Mode:{" "}
            {submitResponse.mode === "api"
              ? `Terkirim ke ${submitResponse.endpoint}`
              : "Simulasi Lokal (siap dihubungkan ke Cloudflare Worker / SIMPEL)"}
          </p>
        </div>
      </div>

      <div className="card-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => setShowJson((prev) => !prev)}
        >
          <Code2 size={18} />
          <span>
            {showJson ? "Sembunyikan JSON" : "Lihat Payload JSON SIMPEL"}
          </span>
        </button>

        <button type="button" className="btn btn-primary" onClick={onRestart}>
          <RotateCcw size={18} />
          <span>Mulai Sesi Baru</span>
        </button>
      </div>

      {showJson && (
        <div className="json-preview-wrap">
          <div className="json-preview-header">
            <span>Payload 1x Request ke SIMPEL / Cloudflare Worker</span>
            <button
              type="button"
              className="btn btn-sm"
              onClick={handleCopyJson}
            >
              <Copy size={14} />
              <span>{copied ? "Tersalin!" : "Salin JSON"}</span>
            </button>
          </div>
          <pre className="json-preview">{jsonString}</pre>
        </div>
      )}
    </section>
  );
}
