import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Clock, LogOut } from 'lucide-react';
import { ExamQuestion, SessionMode } from '../types/exam';
import { formatTimeClock } from '../utils/quizEngine';
import { QuestionCard } from './QuestionCard';

interface QuizSessionViewProps {
  mode: SessionMode;
  questions: ExamQuestion[];
  timeLimitSeconds?: number;
  bookmarkedIds: string[];
  onRecordPracticeAnswer: (questionId: string, isCorrect: boolean) => void;
  onToggleBookmark: (questionId: string) => void;
  onFinishSession: (answers: Record<string, number>, elapsedSeconds: number) => void;
  onExitSession: () => void;
}

export const QuizSessionView: React.FC<QuizSessionViewProps> = ({
  mode,
  questions,
  timeLimitSeconds,
  bookmarkedIds,
  onRecordPracticeAnswer,
  onToggleBookmark,
  onFinishSession,
  onExitSession,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const remainingSeconds =
    mode === 'mock_exam' && timeLimitSeconds
      ? Math.max(0, timeLimitSeconds - elapsedSeconds)
      : null;

  // Live timer for mock exam (and elapsed tracking for practice)
  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Auto-submit when mock exam countdown hits 0
  useEffect(() => {
    if (remainingSeconds === 0 && mode === 'mock_exam') {
      onFinishSession(answers, elapsedSeconds);
    }
  }, [remainingSeconds, mode, answers, elapsedSeconds, onFinishSession]);

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion) return;
    if (mode === 'practice' && typeof answers[currentQuestion.id] === 'number') {
      return; // Locked once answered in practice mode
    }
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
    if (mode === 'practice') {
      onRecordPracticeAnswer(
        currentQuestion.id,
        optionIndex === currentQuestion.correctIndex
      );
    }
  };

  // Keyboard shortcuts: 1-4 to pick option, Enter / ArrowRight for next, ArrowLeft for prev
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key >= '1' && e.key <= '4') {
        handleSelectOption(Number(e.key) - 1);
      } else if (e.key === 'ArrowRight' || (e.key === 'Enter' && mode === 'practice' && currentQuestion && typeof answers[currentQuestion.id] === 'number')) {
        if (currentIndex < questions.length - 1) {
          setCurrentIndex((i) => i + 1);
        } else if (mode === 'practice' && answeredCount === questions.length) {
          onFinishSession(answers, elapsedSeconds);
        }
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  if (!currentQuestion) {
    return null;
  }

  const isCurrentAnswered = typeof answers[currentQuestion.id] === 'number';
  const showFeedback = mode === 'practice' && isCurrentAnswered;
  const isLast = currentIndex === questions.length - 1;
  const unansweredCount = questions.length - answeredCount;

  const handlePrimaryFinishClick = () => {
    if (mode === 'mock_exam' && unansweredCount > 0 && !confirmSubmit) {
      setConfirmSubmit(true);
      return;
    }
    onFinishSession(answers, elapsedSeconds);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Compact Session Header Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900">
            {mode === 'mock_exam' ? 'Thi thử bấm giờ — Unit 1–4' : 'Phiên luyện tập có giải thích'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            Đã trả lời {answeredCount}/{questions.length} câu
            {mode === 'practice' ? ' · Hiển thị giải thích ngay sau mỗi câu' : ' · Chấm điểm & giải thích sau khi nộp bài'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {remainingSeconds !== null && (
            <div
              aria-label="Thời gian còn lại"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                remainingSeconds <= 120
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-white border-slate-200 text-slate-800'
              }`}
            >
              <Clock className="w-4 h-4" aria-hidden="true" />
              {formatTimeClock(remainingSeconds)}
            </div>
          )}

          <button
            type="button"
            onClick={onExitSession}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 hover:border-slate-300 rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            Thoát
          </button>
        </div>
      </div>

      {/* Linear Progress Hairline */}
      <div className="h-1.5 w-full bg-slate-200/70 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-blue-700 transition-all duration-200"
          style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }}
        />
      </div>

      {/* 2-Zone Session Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Stage (8 cols) */}
        <div className="lg:col-span-8">
          <QuestionCard
            question={currentQuestion}
            index={currentIndex}
            total={questions.length}
            selectedOption={answers[currentQuestion.id]}
            showFeedback={showFeedback}
            isBookmarked={bookmarkedIds.includes(currentQuestion.id)}
            onSelectOption={handleSelectOption}
            onToggleBookmark={() => onToggleBookmark(currentQuestion.id)}
          />

          {/* Navigation Footer Controls */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => {
                setConfirmSubmit(false);
                setCurrentIndex((i) => Math.max(0, i - 1));
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 disabled:opacity-40 rounded-lg transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              Câu trước
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={() => {
                  setConfirmSubmit(false);
                  setCurrentIndex((i) => Math.min(questions.length - 1, i + 1));
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
              >
                Câu tiếp theo
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handlePrimaryFinishClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors whitespace-nowrap"
              >
                <CheckSquare className="w-4 h-4" aria-hidden="true" />
                {mode === 'mock_exam' ? 'Nộp bài thi' : 'Xem kết quả tổng kết'}
              </button>
            )}
          </div>
        </div>

        {/* Right Navigator Panel (4 cols) */}
        <aside aria-label="Bảng điều hướng câu hỏi" className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="stationery-card rounded-2xl p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">Bảng câu hỏi</h2>
              <span className="text-xs font-mono text-slate-500 tabular-nums">
                {answeredCount}/{questions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const chosen = answers[q.id];
                const isDone = typeof chosen === 'number';
                const isCurrent = idx === currentIndex;
                const isBookmarked = bookmarkedIds.includes(q.id);

                let btnClass = 'border-slate-200 bg-white text-slate-700 hover:border-slate-400';
                if (mode === 'practice' && isDone) {
                  btnClass =
                    chosen === q.correctIndex
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-rose-300 bg-rose-50 text-rose-800';
                } else if (isDone) {
                  btnClass = 'border-blue-300 bg-blue-50 text-blue-800';
                }

                if (isCurrent) {
                  btnClass += ' ring-2 ring-blue-700 ring-offset-1 font-bold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Chuyển đến câu ${idx + 1}${isDone ? ', đã trả lời' : ''}${isBookmarked ? ', đã đánh dấu' : ''}`}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => {
                      setConfirmSubmit(false);
                      setCurrentIndex(idx);
                    }}
                    className={`relative h-10 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors ${btnClass}`}
                  >
                    {idx + 1}
                    {isBookmarked && (
                      <span
                        aria-hidden="true"
                        className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Inline Submit Warning for Mock Exam */}
            {confirmSubmit && (
              <div className="mt-4 p-3.5 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-xs text-amber-900 font-medium leading-relaxed">
                  Bạn còn <span className="font-mono font-bold">{unansweredCount}</span> câu chưa chọn đáp án. Vẫn muốn nộp bài và chấm điểm ngay?
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmSubmit(false)}
                    className="flex-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50"
                  >
                    Làm tiếp
                  </button>
                  <button
                    type="button"
                    onClick={() => onFinishSession(answers, elapsedSeconds)}
                    className="flex-1 px-3 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                  >
                    Nộp ngay
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handlePrimaryFinishClick}
              className="mt-5 w-full py-2.5 px-4 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
            >
              {mode === 'mock_exam' ? 'Nộp bài & Chấm điểm' : 'Kết thúc & Xem tổng kết'}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
