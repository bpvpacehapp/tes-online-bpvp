import { useCallback, useEffect, useState } from "react";
import { ConsentStep } from "./components/ConsentStep";
import { ExamStep } from "./components/ExamStep";
import { PersonalDataStep } from "./components/PersonalDataStep";
import { PreTestWarningStep } from "./components/PreTestWarningStep";
import { ResultStep } from "./components/ResultStep";
import { StepperHeader } from "./components/StepperHeader";
import { DUMMY_QUESTIONS } from "./data/questions";
import { useRestrictedExam } from "./hooks/useRestrictedExam";
import type {
  AnswersMap,
  ConsentData,
  ExamStep as ExamStepType,
  ExamSubmissionPayload,
  OptionKey,
  PaketPelatihanOption,
  PersonalData,
  Question,
} from "./types/exam";
import {
  buildSubmissionPayload,
  gradeAnswers,
  submitExamPayload,
  type SubmitResponse,
} from "./utils/grading";
import {
  fetchPaketPelatihanList,
  fetchQuestionsForPaket,
} from "./utils/paketApi";

const INITIAL_CONSENT: ConsentData = {
  agreed: false,
  agreedAt: null,
};

const INITIAL_PERSONAL_DATA: PersonalData = {
  nik: "",
  namaLengkap: "",
  jenisKelamin: "",
  tempatLahir: "",
  tanggalLahir: "",
  alamat: "",
  nomorWhatsapp: "",
  emailSiapKerja: "",
  kodePendaftaranSiapKerja: "",
  pendidikanTerakhir: "",
  sedangMenempuhPendidikan: "",
};

export function App() {
  const [step, setStep] = useState<ExamStepType>("consent");
  const [pakets, setPakets] = useState<PaketPelatihanOption[]>([]);
  const [paketLoading, setPaketLoading] = useState(true);
  const [selectedPaketId, setSelectedPaketId] = useState("");
  const [selectedProgramId, setSelectedProgramId] = useState("");
  const [questions, setQuestions] = useState<Question[]>(DUMMY_QUESTIONS);

  const [consent, setConsent] = useState<ConsentData>(INITIAL_CONSENT);
  const [personalData, setPersonalData] = useState<PersonalData>(
    INITIAL_PERSONAL_DATA
  );
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [examStartedAt, setExamStartedAt] = useState<string | null>(null);
  const [violationMessage, setViolationMessage] = useState<string | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    payload: ExamSubmissionPayload;
    submitResponse: SubmitResponse;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchPaketPelatihanList().then((res) => {
      if (!mounted) return;
      setPakets(res.pakets);
      setPaketLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const selectedPaket =
    pakets.find((p) => p.id === selectedPaketId) ?? null;
  const selectedProgram =
    selectedPaket?.programs.find((pr) => pr.id === selectedProgramId) ?? null;

  // Aturan baru: pelanggaran saat tes tetap di Step 3, hapus seluruh jawaban,
  // kembali ke soal nomor 1, dan tampilkan modal peringatan.
  const handleExamViolation = useCallback((reason: string) => {
    setAnswers({});
    setSubmitError(null);
    setViolationMessage(reason);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useRestrictedExam({
    active: step === "exam",
    paused: violationMessage !== null,
    onViolation: handleExamViolation,
  });

  const resetFullSession = useCallback(() => {
    setSelectedPaketId("");
    setSelectedProgramId("");
    setConsent(INITIAL_CONSENT);
    setPersonalData(INITIAL_PERSONAL_DATA);
    setAnswers({});
    setExamStartedAt(null);
    setViolationMessage(null);
    setSubmissionResult(null);
    setSubmitError(null);
    setIsSubmitting(false);
    setStep("consent");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleToggleConsent = (agreed: boolean) => {
    setConsent({
      agreed,
      agreedAt: agreed ? new Date().toISOString() : null,
    });
  };

  const handleSelectAnswer = (questionId: number, option: OptionKey) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));
  };

  const handleStartExam = async () => {
    if (selectedPaketId) {
      const loadedQuestions = await fetchQuestionsForPaket(selectedPaketId);
      setQuestions(loadedQuestions);
    }
    setAnswers({});
    setExamStartedAt(new Date().toISOString());
    setViolationMessage(null);
    setStep("exam");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmitExam = async () => {
    if (!selectedPaket) return;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const grading = gradeAnswers(questions, answers);
      const payload = buildSubmissionPayload(
        selectedPaket,
        selectedProgram,
        consent,
        personalData,
        grading,
        examStartedAt
      );
      const submitResponse = await submitExamPayload(payload);
      setSubmissionResult({ payload, submitResponse });
      setStep("result");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat mengirim jawaban. Silakan coba lagi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="app-shell">
      <StepperHeader currentStep={step} />

      <main className="main-content container">
        {step === "consent" && (
          <ConsentStep
            pakets={pakets}
            paketLoading={paketLoading}
            selectedPaketId={selectedPaketId}
            onSelectPaket={(id) => {
              setSelectedPaketId(id);
              setSelectedProgramId("");
            }}
            selectedProgramId={selectedProgramId}
            onSelectProgram={setSelectedProgramId}
            agreed={consent.agreed}
            onToggleAgree={handleToggleConsent}
            onNext={() => {
              setStep("personal-data");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {step === "personal-data" && (
          <PersonalDataStep
            value={personalData}
            onChange={setPersonalData}
            onBack={() => {
              setStep("consent");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onNext={() => {
              setStep("pre-test");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {step === "pre-test" && selectedPaket && (
          <PreTestWarningStep
            participantName={personalData.namaLengkap || "Peserta"}
            paketName={selectedPaket.namaPaket}
            durationMinutes={selectedPaket.durasiMenit}
            totalQuestions={
              selectedPaket.totalSoal > 0
                ? selectedPaket.totalSoal
                : questions.length
            }
            onBack={() => {
              setStep("personal-data");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartExam={handleStartExam}
          />
        )}

        {step === "exam" && selectedPaket && (
          <ExamStep
            paketName={selectedPaket.namaPaket}
            durationMinutes={selectedPaket.durasiMenit}
            questions={questions}
            answers={answers}
            violationMessage={violationMessage}
            onDismissViolation={() => setViolationMessage(null)}
            onSelectAnswer={handleSelectAnswer}
            onSubmitExam={handleSubmitExam}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        )}

        {step === "result" && submissionResult && (
          <ResultStep
            payload={submissionResult.payload}
            onRestart={resetFullSession}
          />
        )}
      </main>
    </div>
  );
}

export default App;
