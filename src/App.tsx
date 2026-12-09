import { useCallback, useState } from "react";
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
  PersonalData,
} from "./types/exam";
import {
  buildSubmissionPayload,
  gradeAnswers,
  submitExamPayload,
  type SubmitResponse,
} from "./utils/grading";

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
  const [consent, setConsent] = useState<ConsentData>(INITIAL_CONSENT);
  const [personalData, setPersonalData] = useState<PersonalData>(
    INITIAL_PERSONAL_DATA
  );
  const [answers, setAnswers] = useState<AnswersMap>({});
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<{
    payload: ExamSubmissionPayload;
    submitResponse: SubmitResponse;
  } | null>(null);

  const resetToStart = useCallback((reason?: string) => {
    setConsent(INITIAL_CONSENT);
    setPersonalData(INITIAL_PERSONAL_DATA);
    setAnswers({});
    setSubmissionResult(null);
    setSubmitError(null);
    setIsSubmitting(false);
    setResetNotice(reason ?? null);
    setStep("consent");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  useRestrictedExam({
    active: step === "exam",
    onViolation: (reason) => resetToStart(reason),
  });

  const handleToggleConsent = (agreed: boolean) => {
    setResetNotice(null);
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

  const handleSubmitExam = async () => {
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const grading = gradeAnswers(DUMMY_QUESTIONS, answers);
      const payload = buildSubmissionPayload(consent, personalData, grading);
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
            agreed={consent.agreed}
            onToggleAgree={handleToggleConsent}
            onNext={() => {
              setResetNotice(null);
              setStep("personal-data");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            resetNotice={resetNotice}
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

        {step === "pre-test" && (
          <PreTestWarningStep
            participantName={personalData.namaLengkap || "Peserta"}
            totalQuestions={DUMMY_QUESTIONS.length}
            onBack={() => {
              setStep("personal-data");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            onStartExam={() => {
              setStep("exam");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        )}

        {step === "exam" && (
          <ExamStep
            questions={DUMMY_QUESTIONS}
            answers={answers}
            onSelectAnswer={handleSelectAnswer}
            onSubmitExam={handleSubmitExam}
            isSubmitting={isSubmitting}
            submitError={submitError}
          />
        )}

        {step === "result" && submissionResult && (
          <ResultStep
            payload={submissionResult.payload}
            submitResponse={submissionResult.submitResponse}
            onRestart={() => resetToStart()}
          />
        )}
      </main>
    </div>
  );
}

export default App;
