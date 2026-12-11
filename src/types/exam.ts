export type ExamStep = "consent" | "personal-data" | "pre-test" | "exam" | "result";

export type OptionKey = "A" | "B" | "C" | "D";

export const PENDIDIKAN_OPTIONS = [
  "Tidak Sekolah",
  "SD",
  "SMP",
  "SMA/SMK/MA",
  "D1",
  "D2",
  "D3",
  "D4/S1",
  "S2",
  "S3",
] as const;

export const JENIS_KELAMIN_OPTIONS = ["LAKI-LAKI", "PEREMPUAN"] as const;

export const STATUS_PENDIDIKAN_OPTIONS = [
  "Ya, Saya sedang menempuh/melaksanakan pendidikan dasar atau tinggi",
  "Tidak, Saya sedang tidak menempuh/melaksanakan pendidikan dasar atau tinggi",
] as const;

export interface ProgramPelatihanOption {
  id: string;
  programId: string;
  namaProgram: string;
  kelas: number;
  lokasi: string | null;
}

export interface PaketPelatihanOption {
  id: string;
  namaPaket: string;
  tahun: number;
  batch: number;
  durasiMenit: number;
  waktuMulai: string | null;
  waktuSelesai: string | null;
  statusTes: "BELUM_DIBUKA" | "DIBUKA" | "DITUTUP";
  totalSoal: number;
  hasQuestions: boolean;
  programs: ProgramPelatihanOption[];
}

export interface ConsentData {
  agreed: boolean;
  agreedAt: string | null;
}

export interface PersonalData {
  nik: string;
  namaLengkap: string;
  jenisKelamin: (typeof JENIS_KELAMIN_OPTIONS)[number] | "";
  tempatLahir: string;
  tanggalLahir: string;
  alamat: string;
  nomorWhatsapp: string;
  emailSiapKerja: string;
  kodePendaftaranSiapKerja: string;
  pendidikanTerakhir: (typeof PENDIDIKAN_OPTIONS)[number] | "";
  sedangMenempuhPendidikan: (typeof STATUS_PENDIDIKAN_OPTIONS)[number] | "";
}

export interface Question {
  id: number;
  number: number;
  question: string;
  options: Record<OptionKey, string>;
  correctAnswer: OptionKey;
}

export type AnswersMap = Record<number, OptionKey>;

export interface GradedAnswerItem {
  questionId: number;
  questionNumber: number;
  selectedOption: OptionKey | null;
  isCorrect: boolean;
  points: number;
}

export interface GradingResult {
  totalQuestions: number;
  answeredCount: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  pointsPerQuestion: number;
  maxScore: number;
  totalScore: number;
  details: GradedAnswerItem[];
}

export interface ExamSubmissionPayload {
  schemaVersion: string;
  startedAt: string;
  submittedAt: string;
  paketPelatihan: {
    id: string;
    namaPaket: string;
    tahun: number;
    batch: number;
    durasiMenit: number;
  };
  programPelatihan: ProgramPelatihanOption | null;
  consent: ConsentData;
  peserta: PersonalData;
  hasilTes: {
    totalSoal: number;
    dijawab: number;
    benar: number;
    salah: number;
    tidakDijawab: number;
    poinPerSoal: number;
    nilaiMaksimum: number;
    nilaiAkhir: number;
  };
  jawaban: Array<{
    no: number;
    idSoal: number;
    jawaban: OptionKey | null;
    benar: boolean;
    poin: number;
  }>;
}
