-- Schema Cloudflare D1 (SQLite) untuk Hasil Tes Online BPVP Banda Aceh
CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  paket_pelatihan_id TEXT NOT NULL,
  paket_pelatihan_nama TEXT NOT NULL,
  program_pelatihan_id TEXT,
  program_pelatihan_nama TEXT,
  nik TEXT NOT NULL,
  nama_lengkap TEXT NOT NULL,
  jenis_kelamin TEXT NOT NULL,
  tempat_lahir TEXT NOT NULL,
  tanggal_lahir TEXT NOT NULL,
  alamat TEXT NOT NULL,
  nomor_whatsapp TEXT NOT NULL,
  email_siap_kerja TEXT NOT NULL,
  kode_pendaftaran_siap_kerja TEXT NOT NULL,
  pendidikan_terakhir TEXT NOT NULL,
  sedang_menempuh_pendidikan TEXT NOT NULL,
  menempuh_pendidikan INTEGER NOT NULL DEFAULT 0, -- 1 = Iya, 0 = Tidak
  consent_agreed INTEGER NOT NULL DEFAULT 1,
  consent_agreed_at TEXT,
  total_soal INTEGER NOT NULL DEFAULT 50,
  dijawab INTEGER NOT NULL DEFAULT 0,
  benar INTEGER NOT NULL DEFAULT 0,
  salah INTEGER NOT NULL DEFAULT 0,
  tidak_dijawab INTEGER NOT NULL DEFAULT 0,
  nilai_akhir INTEGER NOT NULL DEFAULT 0,
  jawaban_json TEXT NOT NULL, -- JSON array rincian jawaban per nomor soal
  synced_to_simpel INTEGER NOT NULL DEFAULT 0, -- 0 = belum, 1 = sudah
  started_at TEXT,
  submitted_at TEXT NOT NULL,
  deleted_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_submissions_paket ON submissions (paket_pelatihan_id);
CREATE INDEX IF NOT EXISTS idx_submissions_nik ON submissions (nik);
CREATE INDEX IF NOT EXISTS idx_submissions_submitted ON submissions (submitted_at DESC);
CREATE INDEX IF NOT EXISTS idx_submissions_deleted ON submissions (deleted_at);
