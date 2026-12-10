import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  UserCheck,
} from "lucide-react";
import {
  JENIS_KELAMIN_OPTIONS,
  PENDIDIKAN_OPTIONS,
  STATUS_PENDIDIKAN_OPTIONS,
  type PersonalData,
} from "../types/exam";

interface PersonalDataStepProps {
  value: PersonalData;
  onChange: (next: PersonalData) => void;
  onBack: () => void;
  onNext: () => void;
}

type FieldErrors = Partial<Record<keyof PersonalData, string>>;

function validatePersonalData(data: PersonalData): FieldErrors {
  const errors: FieldErrors = {};

  if (!/^\d{16}$/.test(data.nik.trim())) {
    errors.nik = "NIK wajib diisi 16 digit angka sesuai KTP.";
  }
  if (data.namaLengkap.trim().length < 2) {
    errors.namaLengkap = "Nama lengkap (tanpa gelar) wajib diisi.";
  }
  if (!data.jenisKelamin) {
    errors.jenisKelamin = "Pilih jenis kelamin.";
  }
  if (!data.tempatLahir.trim()) {
    errors.tempatLahir = "Tempat lahir wajib diisi.";
  }
  if (!data.tanggalLahir) {
    errors.tanggalLahir = "Tanggal lahir wajib diisi.";
  }
  if (data.alamat.trim().length < 5) {
    errors.alamat = "Alamat lengkap wajib diisi.";
  }
  const cleanWa = data.nomorWhatsapp.replace(/[\s\-().]/g, "");
  if (!/^(08|628)\d{8,12}$/.test(cleanWa)) {
    errors.nomorWhatsapp =
      "Masukkan nomor WhatsApp yang valid (diawali 08 atau 628, 10–14 digit).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.emailSiapKerja.trim())) {
    errors.emailSiapKerja = "Masukkan alamat email SiapKerja yang valid.";
  }
  if (!data.kodePendaftaranSiapKerja.trim()) {
    errors.kodePendaftaranSiapKerja =
      "Kode/Nomor Pendaftaran SiapKerja wajib diisi.";
  }
  if (!data.pendidikanTerakhir) {
    errors.pendidikanTerakhir = "Pilih pendidikan terakhir.";
  }
  if (!data.sedangMenempuhPendidikan) {
    errors.sedangMenempuhPendidikan =
      "Pilih salah satu status pendidikan saat ini.";
  }

  return errors;
}

export function PersonalDataStep({
  value,
  onChange,
  onBack,
  onNext,
}: PersonalDataStepProps) {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [eduOpen, setEduOpen] = useState(false);
  const eduRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (eduRef.current && !eduRef.current.contains(e.target as Node)) {
        setEduOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const updateField = <K extends keyof PersonalData>(
    key: K,
    nextVal: PersonalData[K]
  ) => {
    onChange({ ...value, [key]: nextVal });
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validatePersonalData(value);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    onNext();
  };

  return (
    <section className="card">
      <div className="card-header">
        <div className="icon-pill">
          <UserCheck size={22} />
        </div>
        <div>
          <span className="step-tag">Langkah 2 dari 3</span>
          <h2 className="card-title">Pengisian Data Peserta</h2>
          <p className="card-subtitle">
            Pastikan seluruh data diisi dengan benar sesuai identitas resmi dan
            akun SiapKerja Anda.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="form-grid">
        {/* 1. NIK */}
        <div className="form-field">
          <label htmlFor="nik">
            NIK <span className="required">*</span>
          </label>
          <input
            id="nik"
            type="text"
            inputMode="numeric"
            maxLength={16}
            placeholder="Masukkan 16 digit NIK"
            value={value.nik}
            onChange={(e) =>
              updateField("nik", e.target.value.replace(/\D/g, "").slice(0, 16))
            }
          />
          {errors.nik && <span className="field-error">{errors.nik}</span>}
        </div>

        {/* 2. Nama Lengkap (Tanpa Gelar) */}
        <div className="form-field">
          <label htmlFor="namaLengkap">
            Nama Lengkap (Tanpa Gelar) <span className="required">*</span>
          </label>
          <input
            id="namaLengkap"
            type="text"
            placeholder="Contoh: Muhammad Rizki"
            value={value.namaLengkap}
            onChange={(e) => updateField("namaLengkap", e.target.value)}
          />
          {errors.namaLengkap && (
            <span className="field-error">{errors.namaLengkap}</span>
          )}
        </div>

        {/* 3. Jenis Kelamin (Radio) */}
        <div className="form-field">
          <label>
            Jenis Kelamin <span className="required">*</span>
          </label>
          <div className="radio-grid-2" role="radiogroup" aria-label="Jenis Kelamin">
            {JENIS_KELAMIN_OPTIONS.map((opt) => {
              const checked = value.jenisKelamin === opt;
              return (
                <label
                  key={opt}
                  className={`radio-card ${checked ? "is-checked" : ""}`}
                >
                  <input
                    type="radio"
                    name="jenisKelamin"
                    value={opt}
                    checked={checked}
                    onChange={() => updateField("jenisKelamin", opt)}
                  />
                  <span>{opt === "LAKI-LAKI" ? "Laki-laki" : "Perempuan"}</span>
                </label>
              );
            })}
          </div>
          {errors.jenisKelamin && (
            <span className="field-error">{errors.jenisKelamin}</span>
          )}
        </div>

        {/* 4. Tempat, Tanggal Lahir */}
        <div className="form-row-2">
          <div className="form-field">
            <label htmlFor="tempatLahir">
              Tempat Lahir <span className="required">*</span>
            </label>
            <input
              id="tempatLahir"
              type="text"
              placeholder="Contoh: Banda Aceh"
              value={value.tempatLahir}
              onChange={(e) => updateField("tempatLahir", e.target.value)}
            />
            {errors.tempatLahir && (
              <span className="field-error">{errors.tempatLahir}</span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="tanggalLahir">
              Tanggal Lahir <span className="required">*</span>
            </label>
            <input
              id="tanggalLahir"
              type="date"
              value={value.tanggalLahir}
              onChange={(e) => updateField("tanggalLahir", e.target.value)}
            />
            {errors.tanggalLahir && (
              <span className="field-error">{errors.tanggalLahir}</span>
            )}
          </div>
        </div>

        {/* 5. Alamat */}
        <div className="form-field">
          <label htmlFor="alamat">
            Alamat <span className="required">*</span>
          </label>
          <textarea
            id="alamat"
            rows={3}
            placeholder="Masukkan alamat lengkap sesuai domisili/KTP"
            value={value.alamat}
            onChange={(e) => updateField("alamat", e.target.value)}
          />
          {errors.alamat && (
            <span className="field-error">{errors.alamat}</span>
          )}
        </div>

        {/* 6. Nomor WhatsApp */}
        <div className="form-field">
          <label htmlFor="nomorWhatsapp">
            Nomor WhatsApp <span className="required">*</span>
          </label>
          <input
            id="nomorWhatsapp"
            type="tel"
            inputMode="tel"
            placeholder="Contoh: 081234567890"
            value={value.nomorWhatsapp}
            onChange={(e) => updateField("nomorWhatsapp", e.target.value)}
          />
          {errors.nomorWhatsapp && (
            <span className="field-error">{errors.nomorWhatsapp}</span>
          )}
        </div>

        {/* 7. Email Akun Siap Kerja */}
        <div className="form-field">
          <label htmlFor="emailSiapKerja">
            Email <span className="required">*</span>
          </label>
          <p className="field-desc">
            Masukkan Email yang Digunakan pada Akun Siap Kerja
          </p>
          <input
            id="emailSiapKerja"
            type="email"
            placeholder="nama@email.com"
            value={value.emailSiapKerja}
            onChange={(e) => updateField("emailSiapKerja", e.target.value)}
          />
          {errors.emailSiapKerja && (
            <span className="field-error">{errors.emailSiapKerja}</span>
          )}
        </div>

        {/* 8. Kode/Nomor Pendaftaran Siap Kerja */}
        <div className="form-field">
          <label htmlFor="kodePendaftaranSiapKerja">
            Kode/Nomor Pendaftaran Siap Kerja <span className="required">*</span>
          </label>
          <p className="field-desc">
            Akses halaman berikut ini untuk mengetahui kode/nomor pendaftaran
            di SiapKerja:{" "}
            <a
              href="https://bpvpaceh.my.canva.site/lihatidsiapkerja"
              target="_blank"
              rel="noopener noreferrer"
              className="text-link inline-link"
            >
              <span>https://bpvpaceh.my.canva.site/lihatidsiapkerja</span>
              <ExternalLink size={14} />
            </a>
          </p>
          <input
            id="kodePendaftaranSiapKerja"
            type="text"
            placeholder="Masukkan kode/nomor pendaftaran SiapKerja"
            value={value.kodePendaftaranSiapKerja}
            onChange={(e) =>
              updateField("kodePendaftaranSiapKerja", e.target.value)
            }
          />
          {errors.kodePendaftaranSiapKerja && (
            <span className="field-error">
              {errors.kodePendaftaranSiapKerja}
            </span>
          )}
        </div>

        {/* 9. Pendidikan Terakhir (Custom Dropdown konsisten) */}
        <div className="form-field">
          <label id="pendidikan-label">
            Pendidikan Terakhir <span className="required">*</span>
          </label>
          <div className="combobox" ref={eduRef}>
            <button
              type="button"
              aria-labelledby="pendidikan-label"
              aria-haspopup="listbox"
              aria-expanded={eduOpen}
              className={`select-trigger ${eduOpen ? "is-open" : ""}`}
              onClick={() => setEduOpen((prev) => !prev)}
            >
              <span
                className={
                  value.pendidikanTerakhir ? "select-value" : "select-placeholder"
                }
              >
                {value.pendidikanTerakhir || "-- Pilih Pendidikan Terakhir --"}
              </span>
              <ChevronDown
                size={18}
                className={`select-chevron ${eduOpen ? "is-rotated" : ""}`}
              />
            </button>

            {eduOpen && (
              <ul className="combobox-menu" role="listbox">
                {PENDIDIKAN_OPTIONS.map((opt) => {
                  const isSelected = value.pendidikanTerakhir === opt;
                  return (
                    <li key={opt} role="option" aria-selected={isSelected}>
                      <button
                        type="button"
                        className={`combobox-option ${isSelected ? "is-selected" : ""}`}
                        onClick={() => {
                          updateField("pendidikanTerakhir", opt);
                          setEduOpen(false);
                        }}
                      >
                        <span className="combobox-option-label">{opt}</span>
                        {isSelected && (
                          <Check size={16} className="combobox-check" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          {errors.pendidikanTerakhir && (
            <span className="field-error">{errors.pendidikanTerakhir}</span>
          )}
        </div>

        {/* 10. Sedang Menempuh Pendidikan Dasar atau Tinggi (Ya di awal, Tidak di kedua) */}
        <div className="form-field">
          <label>
            Apakah anda sedang menempuh/melaksanakan pendidikan dasar atau
            tinggi? <span className="required">*</span>
          </label>
          <div className="radio-group">
            {STATUS_PENDIDIKAN_OPTIONS.map((opt) => {
              const checked = value.sedangMenempuhPendidikan === opt;
              return (
                <label
                  key={opt}
                  className={`radio-card ${checked ? "is-checked" : ""}`}
                >
                  <input
                    type="radio"
                    name="sedangMenempuhPendidikan"
                    value={opt}
                    checked={checked}
                    onChange={() =>
                      updateField("sedangMenempuhPendidikan", opt)
                    }
                  />
                  <span>{opt}</span>
                </label>
              );
            })}
          </div>
          {errors.sedangMenempuhPendidikan && (
            <span className="field-error">
              {errors.sedangMenempuhPendidikan}
            </span>
          )}
        </div>

        <div className="card-actions">
          <button type="button" className="btn btn-secondary" onClick={onBack}>
            <ArrowLeft size={18} />
            <span>Kembali</span>
          </button>
          <button type="submit" className="btn btn-primary">
            <span>Lanjut ke Persiapan Tes</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}
