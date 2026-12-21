import React, { useMemo, useState } from 'react';
import { RotateCcw, ArrowLeft } from 'lucide-react';
import { QUESTION_FORMATS } from '../data/phrases';
import { ExamQuestion, QuizResult, SessionMode } from '../types/exam';
import { formatTimeClock, getGradeLabel } from '../utils/quizEngine';
import { QuestionCard } from './QuestionCard';
import { StudyMascot } from './StudyMascot';

interface QuizResultViewProps {
  mode: SessionMode;
  questions: ExamQuestion[];
  answers: Record<string, number>;
  result: QuizResult;
  elapsedSeconds: number;
  bookmarkedIds: string[];
  onToggleBookmark: (questionId: string) => void;
  onRetryMissed: () => void;
  onStartNewSession: () => void;
  onBackHome: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct';

export const QuizResultView: React.FC<QuizResultViewProps> = ({
  mode,
  questions,
  answers,
  result,
  elapsedSeconds,
  bookmarkedIds,
  onToggleBookmark,
  onRetryMissed,
  onStartNewSession,
  onBackHome,
}) => {
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');

  const filteredReview = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, idx, chosen: answers[q.id] }))
      .filter(({ q, chosen }) => {
        const isCorrect = typeof chosen === 'number' && chosen === q.correctIndex;
        if (reviewFilter === 'wrong') return !isCorrect;
        if (reviewFilter === 'correct') return isCorrect;
        return true;
      });
  }, [questions, answers, reviewFilter]);

  const gradeLabel = getGradeLabel(result.score10);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Score Overview Card */}
      <section
        aria-label="Kết quả bài làm"
        className="stationery-card rounded-2xl p-6 sm:p-8 mb-8"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <StudyMascot
              variant={result.score10 >= 6.5 ? 'correct' : 'hint'}
              size="md"
            />
            <div>
              <p className="text-xs font-medium text-slate-500 mb-1">
                {mode === 'mock_exam' ? 'Kết quả bài thi thử' : 'Tổng kết phiên luyện tập'} · Thời gian làm bài{' '}
                <span className="font-mono tabular-nums">{formatTimeClock(elapsedSeconds)}</span>
              </p>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                Xếp loại: {gradeLabel}
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                Đúng {result.correct}/{result.total} câu ({result.accuracy}%) · Sai {result.incorrect} câu
                {result.unanswered > 0 ? ` · Bỏ trống ${result.unanswered} câu` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-baseline gap-1 shrink-0">
            <span className="text-4xl sm:text-5xl font-bold font-mono text-indigo-600 tabular-nums">
              {result.score10.toFixed(1)}
            </span>
            <span className="text-lg font-mono text-slate-400">/10</span>
          </div>
        </div>

        {/* Unit & Format Accuracy Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Độ chính xác theo từng Unit
            </h2>
            <div className="space-y-3">
              {result.byUnit.map((item) => (
                <div key={item.unit}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">Unit {item.unit}</span>
                    <span className="font-mono text-slate-600 tabular-nums">
                      {item.correct}/{item.total} ({item.accuracy}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        item.accuracy >= 70 ? 'bg-emerald-600' : 'bg-amber-600'
                      }`}
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 mb-3">
              Độ chính xác theo dạng bài thi
            </h2>
            <div className="space-y-3">
              {result.byFormat.map((item) => {
                const fmt = QUESTION_FORMATS.find((f) => f.id === item.format);
                return (
                  <div key={item.format}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium text-slate-700">
                        {fmt?.shortLabel ?? item.format}
                      </span>
                      <span className="font-mono text-slate-600 tabular-nums">
                        {item.correct}/{item.total} ({item.accuracy}%)
                      </span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${
                          item.accuracy >= 70 ? 'bg-blue-700' : 'bg-rose-600'
                        }`}
                        style={{ width: `${item.accuracy}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Action Row */}
        <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-3">
          {result.missedQuestionIds.length > 0 && (
            <button
              type="button"
              onClick={onRetryMissed}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Làm lại {result.missedQuestionIds.length} câu chưa đúng
            </button>
          )}
          <button
            type="button"
            onClick={onStartNewSession}
            className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
          >
            Làm đề mới
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium text-slate-600 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Về trang luyện tập
          </button>
        </div>
      </section>

      {/* Detailed Answer Key & Explanations Review */}
      <section aria-label="Chi tiết đáp án và giải thích">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <h2 className="text-lg font-bold text-slate-900">
            Xem lại toàn bộ lời giải chi tiết
          </h2>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
            {(
              [
                { id: 'all', label: `Tất cả (${questions.length})` },
                { id: 'wrong', label: `Chưa đúng (${result.missedQuestionIds.length})` },
                { id: 'correct', label: `Đúng (${result.correct})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReviewFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  reviewFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {filteredReview.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
            Không có câu hỏi nào trong mục lọc này.
          </div>
        ) : (
          <div className="space-y-6">
            {filteredReview.map(({ q, idx, chosen }) => (
              <QuestionCard
                key={q.id}
                question={q}
                index={idx}
                total={questions.length}
                selectedOption={chosen}
                showFeedback={true}
                isBookmarked={bookmarkedIds.includes(q.id)}
                onSelectOption={() => {}}
                onToggleBookmark={() => onToggleBookmark(q.id)}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
