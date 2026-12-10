import { Check } from "lucide-react";
import type { ExamStep } from "../types/exam";

interface StepperHeaderProps {
  currentStep: ExamStep;
}

const STEPS = [
  { id: 1, title: "Persetujuan Data", shortTitle: "Persetujuan", key: "consent" },
  { id: 2, title: "Pengisian Biodata", shortTitle: "Biodata", key: "personal-data" },
  { id: 3, title: "Tes Online (50 Soal)", shortTitle: "Tes Online", key: "exam" },
] as const;

function getActiveStepNumber(step: ExamStep): number {
  switch (step) {
    case "consent":
      return 1;
    case "personal-data":
    case "pre-test":
      return 2;
    case "exam":
      return 3;
    case "result":
      return 4;
  }
}

export function StepperHeader({ currentStep }: StepperHeaderProps) {
  const activeNum = getActiveStepNumber(currentStep);

  return (
    <header className="app-header">
      <div className="container">
        <div className="brand-row">
          <div className="brand-logo-wrap">
            <img
              src="/favicon.png"
              alt="Logo BPVP Banda Aceh"
              className="brand-logo"
            />
          </div>
          <div className="brand-text">
            <h1 className="brand-title">Tes Online Seleksi Peserta</h1>
            <p className="brand-subtitle">
              Balai Pelatihan Vokasi dan Produktivitas Banda Aceh
            </p>
          </div>
        </div>

        <nav aria-label="Tahapan Tes" className="stepper-rail">
          {STEPS.map((step) => {
            const isDone = activeNum > step.id;
            const isActive = activeNum === step.id;
            return (
              <div
                key={step.id}
                aria-current={isActive ? "step" : undefined}
                className={`stepper-segment ${isActive ? "is-active" : ""} ${
                  isDone ? "is-done" : ""
                }`}
              >
                <span className="stepper-badge">
                  {isDone ? <Check size={14} strokeWidth={3} /> : step.id}
                </span>
                <span className="stepper-label-full">{step.title}</span>
                <span className="stepper-label-short">{step.shortTitle}</span>
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
