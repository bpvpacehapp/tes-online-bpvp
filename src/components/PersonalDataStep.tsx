import { useEffect, useRef, useState } from "react";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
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

const FIELD_ORDER: Array<keyof PersonalData> = [
  "nik",
  "namaLengkap",
  "jenisKelamin",
  "tempatLahir",
  "tanggalLahir",
  "alamat",
  "nomorWhatsapp",
  "emailSiapKerja",
  "kodePendaftaranSiapKerja",
  "pendidikanTerakhir",
  "sedangMenempuhPendidikan",
];

const TODAY_ISO = new Date().toISOString().slice(0, 10);

function isoToDdMmYyyy(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function ddMmYyyyToIso(display: string): string {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(display.trim());
  if (!match) return "";
  const [, dStr, mStr, yStr] = match;
  const d = Number(dStr);
  const m = Number(mStr);
  const y = Number(yStr);
  if (y < 1940 || m < 1 || m > 12 || d < 1 || d > 31) return "";
  const date = new Date(Date.UTC(y, m - 1, d));
  if (
    date.getUTCFullYear() !== y ||
    date.getUTCMonth() !== m - 1 ||
    date.getUTCDate() !== d
  ) {
    return "";
  }
  const iso = `${yStr}-${mStr}-${dStr}`;
  const todayIso = new Date().toISOString().slice(0, 10);
  if (iso > todayIso) return "";
  return iso;
}

function formatDateTyping(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function formatTanggalLahirIndo(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const date = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "UTC",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
}

function validatePersonalData(data: PersonalData): FieldErrors {
  const errors: FieldErrors = {};

  if (!/^\d{16}$/.test(data.nik.trim())) {
    const len = data.nik.trim().length;
    errors.nik =
      len === 0
        ? "NIK wajib diisi 16 digit angka sesuai KTP."
        : `NIK harus tepat 16 digit angka (saat ini ${len}/16 digit).`;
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
  if (!data.tanggalLahir || !/^\d{4}-\d{2}-\d{2}$/.test(data.tanggalLahir)) {
    errors.tanggalLahir =
      "Tanggal lahir wajib diisi dengan format DD/MM/YYYY yang valid.";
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
  const [dateInputText, setDateInputText] = useState(() =>
    isoToDdMmYyyy(value.tanggalLahir)
  );
  const eduRef = useRef<HTMLDivElement>(null);
  const nativeDateRef = useRef<HTMLInputElement>(null);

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
      const firstInvalidKey = FIELD_ORDER.find((key) => validationErrors[key]);
      if (firstInvalidKey) {
        const fieldEl = document.querySelector(
          `[data-field="${firstInvalidKey}"]`
        ) as HTMLElement | null;
        if (fieldEl) {
          fieldEl.scrollIntoView({ behavior: "smooth", block: "center" });
          const focusable = fieldEl.querySelector(
            "input, textarea, button, select"
          ) as HTMLElement | null;
          focusable?.focus({ preventScroll: true });
        }
      }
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
          <h2 className="card-title">Pengisian Data Peserta</h2>
          <p className="card-subtitle">
            Pastikan seluruh data diisi dengan benar sesuai identitas resmi dan
            akun SiapKerja Anda.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="form-grid">
        {/* 1. NIK */}
        <div className="form-field" data-field="nik">
          <label htmlFor="nik">
            NIK <span className="required">*</span>
          </label>
          <input
            id="nik"
            type="text"
            inputMode="numeric"
            minLength={16}
            maxLength={16}
            placeholder="Masukkan 16 digit NIK"
            value={value.nik}
            onChange={(e) =>
              updateField("nik", e.target.value.replace(/\D/g, "").slice(0, 16))
            }
          />
          {value.nik.length > 0 && value.nik.length < 16 && !errors.nik && (
            <span className="field-hint">
              {value.nik.length}/16 digit angka
            </span>
          )}
          {errors.nik && <span className="field-error">{errors.nik}</span>}
        </div>

        {/* 2. Nama Lengkap (Tanpa Gelar) */}
        <div className="form-field" data-field="namaLengkap">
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
        <div className="form-field" data-field="jenisKelamin">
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
          <div className="form-field" data-field="tempatLahir">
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

          <div className="form-field" data-field="tanggalLahir">
            <label htmlFor="tanggalLahir">
              Tanggal Lahir <span className="required">*</span>
            </label>
            <div className="date-input-wrap">
              <input
                id="tanggalLahir"
                type="text"
                inputMode="numeric"
                maxLength={10}
                placeholder="DD/MM/YYYY (contoh: 15/08/2001)"
                value={dateInputText}
                onChange={(e) => {
                  const formatted = formatDateTyping(e.target.value);
                  setDateInputText(formatted);
                  const iso = ddMmYyyyToIso(formatted);
                  updateField("tanggalLahir", iso);
                }}
              />
              <button
                type="button"
                className="date-picker-btn"
                aria-label="Pilih tanggal dari kalender"
                onClick={() => {
                  const el = nativeDateRef.current;
                  if (!el) return;
                  if (typeof el.showPicker === "function") {
                    el.showPicker();
                  } else {
                    el.click();
                  }
                }}
              >
                <Calendar size={17} />
              </button>
              <input
                ref={nativeDateRef}
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                className="date-native-hidden"
                max={TODAY_ISO}
                value={value.tanggalLahir}
                onChange={(e) => {
                  const nextIso = e.target.value;
                  updateField("tanggalLahir", nextIso);
                  setDateInputText(isoToDdMmYyyy(nextIso));
                }}
              />
            </div>
            {value.tanggalLahir && (
              <span className="field-hint">
                Terbaca: {formatTanggalLahirIndo(value.tanggalLahir)}
              </span>
            )}
            {errors.tanggalLahir && (
              <span className="field-error">{errors.tanggalLahir}</span>
            )}
          </div>
        </div>

        {/* 5. Alamat */}
        <div className="form-field" data-field="alamat">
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
        <div className="form-field" data-field="nomorWhatsapp">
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
        <div className="form-field" data-field="emailSiapKerja">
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
        <div className="form-field" data-field="kodePendaftaranSiapKerja">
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
        <div className="form-field" data-field="pendidikanTerakhir">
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
        <div className="form-field" data-field="sedangMenempuhPendidikan">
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
            <ChevronLeft size={18} />
            <span>Kembali</span>
          </button>
          <button type="submit" className="btn btn-primary">
            <span>Lanjut</span>
            <ChevronRight size={18} />
          </button>
        </div>
      </form>
    </section>
  );
}
