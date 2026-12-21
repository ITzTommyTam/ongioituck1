import React, { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, RotateCcw } from 'lucide-react';
import { PHRASES, QUESTION_FORMATS, UNITS } from '../data/phrases';
import { QUESTIONS } from '../data/questions';
import { QuestionFormat, QuizSessionConfig, UnitId, UserProgress } from '../types/exam';
import { filterAvailableQuestions } from '../utils/quizEngine';
import { StudyMascot } from './StudyMascot';

interface PracticeSetupViewProps {
  progress: UserProgress;
  onStartSession: (config: QuizSessionConfig) => void;
  onOpenHandbook: () => void;
  onOpenMistakes: () => void;
  onResetProgress: () => void;
}

const ALL_UNITS: UnitId[] = [1, 2, 3, 4];
const ALL_FORMATS: QuestionFormat[] = [
  'fill_blank',
  'cloze',
  'synonym_antonym',
  'error_id',
  'confusable_rewrite',
];
const QUESTION_COUNT_OPTIONS = [10, 15, 20, 60] as const;

export const PracticeSetupView: React.FC<PracticeSetupViewProps> = ({
  progress,
  onStartSession,
  onOpenHandbook,
  onOpenMistakes,
  onResetProgress,
}) => {
  const [selectedUnits, setSelectedUnits] = useState<UnitId[]>(ALL_UNITS);
  const [selectedFormats, setSelectedFormats] = useState<QuestionFormat[]>(ALL_FORMATS);
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [confirmReset, setConfirmReset] = useState(false);

  const matchingQuestions = useMemo(
    () =>
      filterAvailableQuestions(
        QUESTIONS,
        { units: selectedUnits, formats: selectedFormats },
        progress
      ),
    [selectedUnits, selectedFormats, progress]
  );

  const effectiveCount = Math.min(questionCount, matchingQuestions.length);

  const toggleUnit = (unit: UnitId) => {
    setSelectedUnits((prev) => {
      if (prev.includes(unit)) {
        return prev.length === 1 ? prev : prev.filter((u) => u !== unit);
      }
      return [...prev, unit].sort();
    });
  };

  const toggleFormat = (fmt: QuestionFormat) => {
    setSelectedFormats((prev) => {
      if (prev.includes(fmt)) {
        return prev.length === 1 ? prev : prev.filter((f) => f !== fmt);
      }
      return [...prev, fmt];
    });
  };

  const handleStart = () => {
    if (effectiveCount === 0) return;
    onStartSession({
      mode: 'practice',
      units: selectedUnits,
      formats: selectedFormats,
      questionCount: effectiveCount,
    });
  };

  const masteryByUnit = useMemo(() => {
    const correctSet = new Set(progress.correctIds);
    return UNITS.map((u) => {
      const qs = QUESTIONS.filter((q) => q.unit === u.id);
      const done = qs.filter((q) => correctSet.has(q.id)).length;
      const pct = qs.length > 0 ? Math.round((done / qs.length) * 100) : 0;
      return { unit: u, done, total: qs.length, pct };
    });
  }, [progress.correctIds]);

  const totalMastered = progress.correctIds.length;
  const overallPct = Math.round((totalMastered / QUESTIONS.length) * 100);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-7">
      {/* Editorial Header */}
      <div className="mb-6 pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-1.5">
            Chuyên đề Tiếng Anh THPT · {PHRASES.length} cấu trúc trọng tâm · {QUESTIONS.length} câu hỏi có giải thích
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Ôn luyện trắc nghiệm Giới từ &amp; Cụm động từ (Unit 1–4)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Chọn Unit và dạng bài thi bạn muốn luyện. Sau mỗi câu trả lời, hệ thống phân tích công thức, dịch câu, loại trừ đáp án nhiễu và gợi ý mẹo ghi nhớ.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenHandbook}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40 rounded-xl transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" />
          Tra cứu {PHRASES.length} cấu trúc gốc
        </button>
      </div>

      {/* Main 2-Zone Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* Left Zone (8 cols): Interactive Practice Configurator */}
        <section
          aria-label="Cấu hình bài luyện tập"
          className="lg:col-span-8 stationery-card rounded-2xl p-5 sm:p-6"
        >
          {/* Step 1: Select Units */}
          <div className="mb-6">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-semibold text-slate-900">
                1. Chọn phạm vi Unit ôn tập
              </h2>
              <button
                type="button"
                onClick={() => setSelectedUnits(ALL_UNITS)}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Chọn cả 4 Unit
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {UNITS.map((u) => {
                const isSelected = selectedUnits.includes(u.id);
                const phraseCount = PHRASES.filter((p) => p.unit === u.id).length;
                const qCount = QUESTIONS.filter((q) => q.unit === u.id).length;
                return (
                  <button
                    key={u.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleUnit(u.id)}
                    className={`text-left p-4 rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {u.title}
                      </span>
                      <span className="text-xs text-slate-500 tabular-nums">
                        {phraseCount} cụm · {qCount} câu
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                      {u.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Select Exam Formats */}
          <div className="mb-6 pt-5 border-t border-slate-100">
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="text-base font-semibold text-slate-900">
                2. Chọn dạng bài thi trắc nghiệm
              </h2>
              <button
                type="button"
                onClick={() => setSelectedFormats(ALL_FORMATS)}
                className="text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Chọn tất cả dạng bài
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {QUESTION_FORMATS.map((fmt, idx) => {
                const isSelected = selectedFormats.includes(fmt.id);
                const countInSelectedUnits = QUESTIONS.filter(
                  (q) => q.format === fmt.id && selectedUnits.includes(q.unit)
                ).length;
                const spanFull = idx === QUESTION_FORMATS.length - 1;
                return (
                  <button
                    key={fmt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => toggleFormat(fmt.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-lg border transition-colors flex items-start justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                      spanFull ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50/40'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          isSelected
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3" strokeWidth={3} />}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-slate-900 leading-snug">
                          {fmt.label}
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                          {fmt.description}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 whitespace-nowrap shrink-0 mt-0.5">
                      <span className="font-mono tabular-nums font-medium">{countInSelectedUnits}</span> câu
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Question Count & Primary CTA */}
          <div className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-slate-500 mb-2">
                3. Số lượng câu mỗi lượt (có sẵn {matchingQuestions.length} câu phù hợp)
              </div>
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {QUESTION_COUNT_OPTIONS.map((num) => {
                  const label = num === 60 ? 'Tất cả' : `${num} câu`;
                  const isActive = questionCount === num;
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setQuestionCount(num)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        isActive
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={effectiveCount === 0}
              onClick={handleStart}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:translate-y-px disabled:bg-slate-300 rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
            >
              Bắt đầu luyện tập ({effectiveCount} câu)
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </section>

        {/* Right Zone (4 cols): Study Progress & Mastery */}
        <aside aria-label="Tiến độ ôn tập cá nhân" className="lg:col-span-4 space-y-5">
          <div className="stationery-card rounded-2xl p-6">
            <div className="flex items-center gap-4 pb-5 mb-5 border-b border-slate-100">
              <StudyMascot variant="study" size="md" />
              <div>
                <h2 className="text-base font-semibold text-slate-900">Tiến độ của bạn</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  <span className="font-mono tabular-nums font-medium text-indigo-700">{overallPct}%</span> hoàn thành · Cố gắng ôn đều mỗi ngày nhé!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-5 border-b border-slate-100">
              <div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {totalMastered}
                  <span className="text-sm font-normal text-slate-400">/{QUESTIONS.length}</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Câu đã làm đúng</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums">
                  {progress.bestMockScore !== null ? progress.bestMockScore.toFixed(1) : '—'}
                  <span className="text-sm font-normal text-slate-400">/10</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Điểm thi thử cao nhất</div>
              </div>
            </div>

            {/* Per-Unit Mastery Bars */}
            <div className="mt-5 space-y-3.5">
              {masteryByUnit.map(({ unit, done, total, pct }) => (
                <div key={unit.id}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="font-medium text-slate-700">{unit.title}</span>
                    <span className="text-slate-500">
                      <span className="font-mono tabular-nums">{done}/{total}</span> câu
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-700 transition-all duration-200"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Mistake Review Link */}
            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="text-xs text-slate-600">
                Câu cần ôn lại:{' '}
                <span className="font-semibold font-mono text-slate-900 tabular-nums">
                  {progress.mistakeIds.length}
                </span>
              </div>
              <button
                type="button"
                onClick={onOpenMistakes}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Xem câu hay sai →
              </button>
            </div>
          </div>

          {/* Secondary Utility: Study Tips & Reset */}
          <div className="stationery-card rounded-2xl p-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-2">
              Mẹo dùng phím tắt khi luyện
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Nhấn phím <span className="font-mono font-semibold text-slate-800">1–4</span> để chọn nhanh đáp án A, B, C, D và nhấn{' '}
              <span className="font-mono font-semibold text-slate-800">Enter</span> để chuyển sang câu tiếp theo.
            </p>
            {progress.answeredIds.length > 0 && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    Xóa lịch sử ôn tập
                  </button>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-rose-700 font-medium">Xóa toàn bộ tiến độ?</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1"
                      >
                        Hủy
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onResetProgress();
                          setConfirmReset(false);
                        }}
                        className="text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 px-2.5 py-1 rounded"
                      >
                        Xác nhận
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
