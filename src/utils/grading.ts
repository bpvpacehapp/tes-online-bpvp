import type {
  AnswersMap,
  ConsentData,
  ExamSubmissionPayload,
  GradingResult,
  PaketPelatihanOption,
  PersonalData,
  ProgramPelatihanOption,
  Question,
} from "../types/exam";

export function gradeAnswers(
  questions: Question[],
  answers: AnswersMap
): GradingResult {
  const totalQuestions = questions.length;
  const pointsPerQuestion =
    totalQuestions > 0 ? Number((100 / totalQuestions).toFixed(2)) : 0;

  const details = questions.map((q) => {
    const selectedOption = answers[q.id] ?? null;
    const isCorrect = selectedOption !== null && selectedOption === q.correctAnswer;
    const points = isCorrect ? pointsPerQuestion : 0;

    return {
      questionId: q.id,
      questionNumber: q.number,
      selectedOption,
      isCorrect,
      points,
    };
  });

  const answeredCount = details.filter((d) => d.selectedOption !== null).length;
  const correctCount = details.filter((d) => d.isCorrect).length;
  const wrongCount = details.filter(
    (d) => d.selectedOption !== null && !d.isCorrect
  ).length;
  const unansweredCount = details.length - answeredCount;
  const maxScore = totalQuestions > 0 ? 100 : 0;
  const totalScore =
    totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return {
    totalQuestions,
    answeredCount,
    correctCount,
    wrongCount,
    unansweredCount,
    pointsPerQuestion,
    maxScore,
    totalScore,
    details,
  };
}

export function buildSubmissionPayload(
  paket: PaketPelatihanOption,
  program: ProgramPelatihanOption | null,
  consent: ConsentData,
  personalData: PersonalData,
  grading: GradingResult,
  startedAt: string | null
): ExamSubmissionPayload {
  const submittedAt = new Date().toISOString();
  return {
    schemaVersion: "1.2.0",
    startedAt: startedAt ?? submittedAt,
    submittedAt,
    paketPelatihan: {
      id: paket.id,
      namaPaket: paket.namaPaket,
      tahun: paket.tahun,
      batch: paket.batch,
      durasiMenit: paket.durasiMenit,
    },
    programPelatihan: program,
    consent: {
      agreed: consent.agreed,
      agreedAt: consent.agreedAt,
    },
    peserta: { ...personalData },
    hasilTes: {
      totalSoal: grading.totalQuestions,
      dijawab: grading.answeredCount,
      benar: grading.correctCount,
      salah: grading.wrongCount,
      tidakDijawab: grading.unansweredCount,
      poinPerSoal: grading.pointsPerQuestion,
      nilaiMaksimum: grading.maxScore,
      nilaiAkhir: grading.totalScore,
    },
    jawaban: grading.details.map((item) => ({
      no: item.questionNumber,
      idSoal: item.questionId,
      jawaban: item.selectedOption,
      benar: item.isCorrect,
      poin: item.points,
    })),
  };
}

export interface SubmitResponse {
  mode: "api" | "local-simulation";
  endpoint: string;
  payloadSizeBytes: number;
}

export async function submitExamPayload(
  payload: ExamSubmissionPayload
): Promise<SubmitResponse> {
  const endpoint = import.meta.env.VITE_SUBMIT_API_URL as string | undefined;
  const jsonBody = JSON.stringify(payload);
  const payloadSizeBytes = new Blob([jsonBody]).size;

  if (!endpoint) {
    await new Promise((resolve) => setTimeout(resolve, 450));
    return {
      mode: "local-simulation",
      endpoint: "(Belum dikonfigurasi — set VITE_SUBMIT_API_URL)",
      payloadSizeBytes,
    };
  }

  const apiKey = import.meta.env.VITE_EXTERNAL_API_KEY as string | undefined;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(apiKey ? { "x-api-key": apiKey } : {}),
    },
    body: jsonBody,
  });

  if (!response.ok) {
    throw new Error(`Gagal mengirim hasil tes (HTTP ${response.status})`);
  }

  return {
    mode: "api",
    endpoint,
    payloadSizeBytes,
  };
}
