import { useState } from "react";
import { CheckCircle2, ChevronDown, ChevronUp, RotateCcw } from "lucide-react";
import type { ExamSubmissionPayload } from "../types/exam";

interface ResultStepProps {
  payload: ExamSubmissionPayload;
  onRestart: () => void;
}

export function ResultStep({ payload, onRestart }: ResultStepProps) {
  const [showData, setShowData] = useState(false);

  const isEnrolled = payload.peserta.sedangMenempuhPendidikan
    .toLowerCase()
    .startsWith("ya");

  return (
    <section className="card">
      <div className="result-centered">
        <div className="result-success-icon" aria-hidden="true">
          <CheckCircle2 size={56} strokeWidth={2.2} />
        </div>

        <h2 className="result-congrats-title">
          Selamat, Anda Telah Menyelesaikan Tes!
        </h2>
        <p className="result-congrats-desc">
          Terima kasih <strong>{payload.peserta.namaLengkap}</strong> telah
          mengikuti tes seleksi peserta pelatihan{" "}
          <strong>{payload.paketPelatihan.namaPaket}</strong>. Jawaban dan data
          Anda telah berhasil dikirim untuk diproses oleh panitia BPVP Banda
          Aceh.
        </p>
      </div>

      {/* Dropdown untuk menampilkan data yang telah diisi sebelumnya */}
      <div className="data-dropdown-wrap">
        <button
          type="button"
          className="data-dropdown-trigger"
          aria-expanded={showData}
          onClick={() => setShowData((prev) => !prev)}
        >
          <span>Lihat Data yang Telah Anda Isi</span>
          {showData ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </button>

        {showData && (
          <div className="data-dropdown-panel">
            <dl className="summary-list">
              <div>
                <dt>Paket Pelatihan</dt>
                <dd>{payload.paketPelatihan.namaPaket}</dd>
              </div>
              {payload.programPelatihan && (
                <div>
                  <dt>Program Pelatihan</dt>
                  <dd>{payload.programPelatihan.namaProgram}</dd>
                </div>
              )}
              <div>
                <dt>NIK</dt>
                <dd>{payload.peserta.nik}</dd>
              </div>
              <div>
                <dt>Nama Lengkap (Tanpa Gelar)</dt>
                <dd>{payload.peserta.namaLengkap}</dd>
              </div>
              <div>
                <dt>Jenis Kelamin</dt>
                <dd>{payload.peserta.jenisKelamin}</dd>
              </div>
              <div>
                <dt>Tempat, Tanggal Lahir</dt>
                <dd>
                  {payload.peserta.tempatLahir}, {payload.peserta.tanggalLahir}
                </dd>
              </div>
              <div>
                <dt>Alamat</dt>
                <dd>{payload.peserta.alamat}</dd>
              </div>
              <div>
                <dt>Nomor WhatsApp</dt>
                <dd>{payload.peserta.nomorWhatsapp}</dd>
              </div>
              <div>
                <dt>Email Akun SiapKerja</dt>
                <dd>{payload.peserta.emailSiapKerja}</dd>
              </div>
              <div>
                <dt>Kode/Nomor Pendaftaran SiapKerja</dt>
                <dd>{payload.peserta.kodePendaftaranSiapKerja}</dd>
              </div>
              <div>
                <dt>Pendidikan Terakhir</dt>
                <dd>{payload.peserta.pendidikanTerakhir}</dd>
              </div>
              <div>
                <dt>Sedang Menempuh Pendidikan Dasar/Tinggi</dt>
                <dd>{isEnrolled ? "Iya" : "Tidak"}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>

      <div className="result-restart-row">
        <p className="result-restart-note">
          Jika Anda kurang yakin atau ada data yang keliru, silakan ikuti ujian
          ulang.
        </p>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          <RotateCcw size={18} />
          <span>Mulai Ujian Lagi</span>
        </button>
      </div>
    </section>
  );
}
