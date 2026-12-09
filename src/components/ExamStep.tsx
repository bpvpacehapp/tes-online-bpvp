import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Send,
} from "lucide-react";
import type { AnswersMap, OptionKey, Question } from "../types/exam";

interface ExamStepProps {
  questions: Question[];
  answers: AnswersMap;
  onSelectAnswer: (questionId: number, option: OptionKey) => void;
  onSubmitExam: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];

export function ExamStep({
  questions,
  answers,
  onSelectAnswer,
  onSubmitExam,
  isSubmitting,
  submitError,
}: ExamStepProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmUnanswered, setConfirmUnanswered] = useState(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const unansweredCount = totalQuestions - answeredCount;

  const handleRequestSubmit = () => {
    if (unansweredCount > 0 && !confirmUnanswered) {
      setConfirmUnanswered(true);
      return;
    }
    onSubmitExam();
  };

  return (
    <div className="exam-layout no-select">
      <section className="card exam-main">
        <div className="exam-topbar">
          <div>
            <span className="step-tag">
              Langkah 3 dari 3 • Soal {currentQuestion.number} dari{" "}
              {totalQuestions}
            </span>
            <p className="exam-status-text">
              Terjawab: <strong>{answeredCount}</strong> / {totalQuestions} soal
            </p>
          </div>
          <div className="progress-wrap" aria-label="Progres pengerjaan">
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="progress-label">{progressPercent}%</span>
          </div>
        </div>

        <div className="question-box">
          <div className="question-number">Soal {currentQuestion.number}</div>
          <p className="question-text">{currentQuestion.question}</p>

          <div className="options-list" role="radiogroup" aria-label={`Pilihan soal ${currentQuestion.number}`}>
            {OPTION_KEYS.map((key) => {
              const isSelected = answers[currentQuestion.id] === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`option-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={() => {
                    onSelectAnswer(currentQuestion.id, key);
                    setConfirmUnanswered(false);
                  }}
                >
                  <span className="option-badge">{key}</span>
                  <span className="option-text">
                    {currentQuestion.options[key]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {submitError && (
          <div className="alert alert-danger" role="alert">
            <AlertCircle size={18} className="alert-icon" />
            <div>
              <strong>Gagal Mengirim Jawaban</strong>
              <p>{submitError}</p>
            </div>
          </div>
        )}

        {confirmUnanswered && (
          <div className="alert alert-warning" role="alert">
            <AlertCircle size={18} className="alert-icon" />
            <div>
              <strong>Masih ada {unansweredCount} soal belum dijawab.</strong>
              <p>
                Soal yang kosong bernilai 0 poin. Klik{" "}
                <strong>Kirim Jawaban Sekarang</strong> sekali lagi jika Anda
                yakin ingin menyelesaikan tes.
              </p>
            </div>
          </div>
        )}

        <div className="card-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={currentIndex === 0 || isSubmitting}
            onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
          >
            <ArrowLeft size={18} />
            <span>Sebelumnya</span>
          </button>

          <div className="action-right-group">
            {currentIndex < totalQuestions - 1 ? (
              <button
                type="button"
                className="btn btn-primary"
                disabled={isSubmitting}
                onClick={() =>
                  setCurrentIndex((idx) =>
                    Math.min(totalQuestions - 1, idx + 1)
                  )
                }
              >
                <span>Berikutnya</span>
                <ArrowRight size={18} />
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-success"
                disabled={isSubmitting}
                onClick={handleRequestSubmit}
              >
                <Send size={18} />
                <span>
                  {isSubmitting
                    ? "Mengirim..."
                    : confirmUnanswered
                      ? "Kirim Jawaban Sekarang"
                      : "Selesai & Kirim Jawaban"}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>

      <aside className="card exam-sidebar">
        <div className="sidebar-header">
          <h3>Navigasi Soal</h3>
          <span className="sidebar-meta">
            {answeredCount}/{totalQuestions}
          </span>
        </div>

        <div className="question-grid">
          {questions.map((q, idx) => {
            const isAnswered = Boolean(answers[q.id]);
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q.id}
                type="button"
                className={`grid-num ${isCurrent ? "is-current" : ""} ${
                  isAnswered ? "is-answered" : ""
                }`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Soal ${q.number}${isAnswered ? " sudah dijawab" : ""}`}
              >
                {q.number}
              </button>
            );
          })}
        </div>

        <div className="sidebar-legend">
          <span className="legend-item">
            <i className="dot dot-current" /> Aktif
          </span>
          <span className="legend-item">
            <i className="dot dot-answered" /> Terjawab
          </span>
          <span className="legend-item">
            <i className="dot dot-empty" /> Kosong
          </span>
        </div>

        <button
          type="button"
          className="btn btn-success btn-full"
          disabled={isSubmitting}
          onClick={handleRequestSubmit}
        >
          <CheckCircle2 size={18} />
          <span>
            {isSubmitting
              ? "Mengirim..."
              : confirmUnanswered
                ? "Konfirmasi Kirim"
                : "Selesai & Kirim"}
          </span>
        </button>
      </aside>
    </div>
  );
}
