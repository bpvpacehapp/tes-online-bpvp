import { ShieldCheck, ArrowRight, AlertTriangle } from "lucide-react";

interface ConsentStepProps {
  agreed: boolean;
  onToggleAgree: (agreed: boolean) => void;
  onNext: () => void;
  resetNotice: string | null;
}

export function ConsentStep({
  agreed,
  onToggleAgree,
  onNext,
  resetNotice,
}: ConsentStepProps) {
  return (
    <section className="card">
      {resetNotice && (
        <div className="alert alert-danger" role="alert">
          <AlertTriangle size={20} className="alert-icon" />
          <div>
            <strong>Sesi Sebelumnya Dibatalkan</strong>
            <p>{resetNotice}</p>
          </div>
        </div>
      )}

      <div className="card-header">
        <div className="icon-pill">
          <ShieldCheck size={22} />
        </div>
        <div>
          <span className="step-tag">Langkah 1 dari 3</span>
          <h2 className="card-title">Persetujuan Penggunaan Data Pribadi</h2>
        </div>
      </div>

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
          disabled={!agreed}
          onClick={onNext}
        >
          <span>Lanjut ke Pengisian Data</span>
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
