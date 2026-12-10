import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Send,
} from "lucide-react";
import type { AnswersMap, OptionKey, Question } from "../types/exam";

interface ExamStepProps {
  paketName: string;
  durationMinutes: number;
  questions: Question[];
  answers: AnswersMap;
  violationMessage: string | null;
  onDismissViolation: () => void;
  onSelectAnswer: (questionId: number, option: OptionKey) => void;
  onSubmitExam: () => void;
  isSubmitting: boolean;
  submitError: string | null;
}

const OPTION_KEYS: OptionKey[] = ["A", "B", "C", "D"];

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function ExamStep({
  paketName,
  durationMinutes,
  questions,
  answers,
  violationMessage,
  onDismissViolation,
  onSelectAnswer,
  onSubmitExam,
  isSubmitting,
  submitError,
}: ExamStepProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(
    () => durationMinutes * 60
  );
  const autoSubmittedRef = useRef(false);
  const onSubmitRef = useRef(onSubmitExam);

  useEffect(() => {
    onSubmitRef.current = onSubmitExam;
  }, [onSubmitExam]);

  // Timer default 1 jam (60 menit)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          if (!autoSubmittedRef.current) {
            autoSubmittedRef.current = true;
            onSubmitRef.current();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalQuestions = questions.length;
  const progressPercent = Math.round((answeredCount / totalQuestions) * 100);
  const unansweredCount = totalQuestions - answeredCount;
  const isTimeLow = remainingSeconds <= 300;

  return (
    <div className="exam-layout no-select">
      <section className="card exam-main">
        <div className="exam-topbar">
          <div>
            <span className="step-tag">
              Langkah 3 dari 3 • Soal {currentQuestion.number} dari{" "}
              {totalQuestions}
            </span>
            <p className="exam-paket-label">{paketName}</p>
            <p className="exam-status-text">
              Terjawab: <strong>{answeredCount}</strong> / {totalQuestions} soal
            </p>
          </div>

          <div className="exam-topbar-right">
            <div className={`timer-pill ${isTimeLow ? "is-low" : ""}`}>
              <Clock size={16} />
              <span>{formatCountdown(remainingSeconds)}</span>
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
        </div>

        <div className="question-box">
          <div className="question-number">Soal {currentQuestion.number}</div>
          <p className="question-text">{currentQuestion.question}</p>

          <div
            className="options-list"
            role="radiogroup"
            aria-label={`Pilihan soal ${currentQuestion.number}`}
          >
            {OPTION_KEYS.map((key) => {
              const isSelected = answers[currentQuestion.id] === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`option-btn ${isSelected ? "is-selected" : ""}`}
                  onClick={() => onSelectAnswer(currentQuestion.id, key)}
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
                onClick={() => setConfirmModalOpen(true)}
              >
                <Send size={18} />
                <span>
                  {isSubmitting ? "Mengirim..." : "Selesai & Kirim Jawaban"}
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
          onClick={() => setConfirmModalOpen(true)}
        >
          <CheckCircle2 size={18} />
          <span>{isSubmitting ? "Mengirim..." : "Selesai & Kirim"}</span>
        </button>
      </aside>

      {/* Modal Konfirmasi Submit */}
      {confirmModalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-icon modal-icon-info">
              <CheckCircle2 size={26} />
            </div>
            <h3 className="modal-title">Konfirmasi Pengiriman Jawaban</h3>
            <p className="modal-body">
              Apakah Anda sudah yakin untuk mengirim seluruh jawaban tes ini?
              Setelah dikirim, jawaban tidak dapat diubah lagi.
            </p>
            <div className="modal-summary-grid">
              <div className="modal-summary-item">
                <span>Soal Terjawab</span>
                <strong>{answeredCount}</strong>
              </div>
              <div className="modal-summary-item">
                <span>Soal Kosong</span>
                <strong>{unansweredCount}</strong>
              </div>
            </div>
            {unansweredCount > 0 && (
              <p className="modal-note">
                Anda tetap diperbolehkan mengirim meskipun masih ada{" "}
                <strong>{unansweredCount}</strong> soal yang kosong (bernilai 0
                poin).
              </p>
            )}
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isSubmitting}
                onClick={() => setConfirmModalOpen(false)}
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                className="btn btn-success"
                disabled={isSubmitting}
                onClick={() => {
                  setConfirmModalOpen(false);
                  onSubmitExam();
                }}
              >
                <Send size={16} />
                <span>
                  {isSubmitting ? "Mengirim..." : "Ya, Kirim Jawaban"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Peringatan Pelanggaran Aturan Ujian */}
      {violationMessage && (
        <div className="modal-backdrop" role="alertdialog" aria-modal="true">
          <div className="modal-card">
            <div className="modal-icon modal-icon-danger">
              <AlertTriangle size={26} />
            </div>
            <h3 className="modal-title">Peringatan Pelanggaran Ujian</h3>
            <p className="modal-body">{violationMessage}</p>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setCurrentIndex(0);
                  setConfirmModalOpen(false);
                  onDismissViolation();
                }}
              >
                Mengerti, Ulangi dari Nomor 1
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
