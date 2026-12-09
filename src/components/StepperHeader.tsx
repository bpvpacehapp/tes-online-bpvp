import { Check } from "lucide-react";
import type { ExamStep } from "../types/exam";

interface StepperHeaderProps {
  currentStep: ExamStep;
}

const STEPS = [
  { id: 1, title: "Persetujuan Data", key: "consent" },
  { id: 2, title: "Pengisian Biodata", key: "personal-data" },
  { id: 3, title: "Tes Online (50 Soal)", key: "exam" },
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
          <div>
            <p className="brand-eyebrow">
              Kementerian Ketenagakerjaan RI • BPVP Banda Aceh
            </p>
            <h1 className="brand-title">Tes Online Seleksi Peserta Pelatihan</h1>
          </div>
        </div>

        <nav aria-label="Tahapan Tes" className="stepper">
          {STEPS.map((step, index) => {
            const isDone = activeNum > step.id;
            const isActive = activeNum === step.id;
            return (
              <div key={step.id} className="stepper-item-wrap">
                <div
                  className={`stepper-item ${isActive ? "is-active" : ""} ${
                    isDone ? "is-done" : ""
                  }`}
                >
                  <span className="stepper-badge">
                    {isDone ? <Check size={14} strokeWidth={3} /> : step.id}
                  </span>
                  <span className="stepper-label">{step.title}</span>
                </div>
                {index < STEPS.length - 1 && (
                  <div
                    className={`stepper-line ${isDone ? "is-done" : ""}`}
                    aria-hidden="true"
                  />
                )}
              </div>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
