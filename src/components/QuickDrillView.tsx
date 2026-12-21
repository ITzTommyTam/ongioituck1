import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import { UNITS } from '../data/phrases';
import { UnitId } from '../types/exam';
import { buildQuickDrillDeck, QuickDrillItem } from '../utils/quickDrill';
import { getGradeLabel } from '../utils/quizEngine';
import { StudyMascot } from './StudyMascot';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const ALL_UNITS: UnitId[] = [1, 2, 3, 4];
const ROUND_SIZES = [15, 30, 100] as const;

export const QuickDrillView: React.FC = () => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [roundSize, setRoundSize] = useState<number>(15);
  const [showMeaningHint, setShowMeaningHint] = useState<boolean>(false);
  const [seed, setSeed] = useState<number>(() => Date.now());
  const [retryPhraseIds, setRetryPhraseIds] = useState<string[] | undefined>(undefined);

  const deck: QuickDrillItem[] = useMemo(() => {
    const units = unitFilter === 'all' ? ALL_UNITS : [unitFilter];
    return buildQuickDrillDeck(units, roundSize, seed, retryPhraseIds);
  }, [unitFilter, roundSize, seed, retryPhraseIds]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [isFinished, setIsFinished] = useState(false);

  const resetRound = (nextSeed: number, nextRetryIds?: string[]) => {
    setRetryPhraseIds(nextRetryIds);
    setSeed(nextSeed);
    setCurrentIndex(0);
    setAnswers({});
    setStreak(0);
    setBestStreak(0);
    setIsFinished(false);
  };

  const handleChangeUnit = (nextUnit: UnitId | 'all') => {
    setUnitFilter(nextUnit);
    resetRound(Date.now(), undefined);
  };

  const handleChangeSize = (nextSize: number) => {
    setRoundSize(nextSize);
    resetRound(Date.now(), undefined);
  };

  const currentItem = deck[currentIndex];
  const chosenIndex = currentItem ? answers[currentItem.id] : undefined;
  const isAnswered = typeof chosenIndex === 'number';
  const isCorrect = isAnswered && currentItem && chosenIndex === currentItem.correctIndex;
  const isLast = currentIndex === deck.length - 1;

  const handleSelectOption = (optionIndex: number) => {
    if (!currentItem || isAnswered) return;
    setAnswers((prev) => ({ ...prev, [currentItem.id]: optionIndex }));
    if (optionIndex === currentItem.correctIndex) {
      setStreak((prev) => {
        const next = prev + 1;
        setBestStreak((best) => Math.max(best, next));
        return next;
      });
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    if (isLast) {
      setIsFinished(true);
    } else {
      setCurrentIndex((i) => i + 1);
    }
  };

  // Keyboard support: 1-4 to pick option, Enter / ArrowRight for next
  useEffect(() => {
    if (isFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;

      if (e.key >= '1' && e.key <= '4') {
        handleSelectOption(Number(e.key) - 1);
      } else if ((e.key === 'Enter' || e.key === 'ArrowRight') && isAnswered) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const stats = useMemo(() => {
    let correct = 0;
    const missed: QuickDrillItem[] = [];
    for (const item of deck) {
      const ans = answers[item.id];
      if (ans === item.correctIndex) {
        correct += 1;
      } else if (typeof ans === 'number') {
        missed.push(item);
      }
    }
    const answeredCount = Object.keys(answers).length;
    const score10 = deck.length > 0 ? Math.round(((correct / deck.length) * 10) * 10) / 10 : 0;
    const accuracy = deck.length > 0 ? Math.round((correct / deck.length) * 100) : 0;
    return { correct, answeredCount, missed, score10, accuracy };
  }, [deck, answers]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-7 sm:py-9">
      {/* Header */}
      <div className="mb-6 pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-1.5">
            Luyện phản xạ nhanh · Trọn bộ 84 cụm độc nhất từ Unit 1–4 · Phím tắt 1–4 &amp; Enter
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Điền nhanh giới từ (Pass _____)
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
            Nhìn nhanh gốc cụm từ và chọn giới từ/tiểu từ đi kèm chính xác. Sau mỗi câu sẽ hiện nghĩa, ví dụ và lưu ý bẫy thi.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMeaningHint((v) => !v)}
          aria-pressed={showMeaningHint}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
            showMeaningHint
              ? 'bg-indigo-50 border-indigo-200 text-indigo-800'
              : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
          }`}
        >
          {showMeaningHint ? (
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          {showMeaningHint ? 'Đang hiện nghĩa gợi ý' : 'Hiện gợi ý nghĩa'}
        </button>
      </div>

      {/* Filter Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleChangeUnit('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
              unitFilter === 'all' && !retryPhraseIds
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            Tất cả Unit
          </button>
          {UNITS.map((u) => {
            const active = unitFilter === u.id && !retryPhraseIds;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => handleChangeUnit(u.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {u.title}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {ROUND_SIZES.map((size) => {
            const active = roundSize === size && !retryPhraseIds;
            return (
              <button
                key={size}
                type="button"
                onClick={() => handleChangeSize(size)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {size === 100 ? 'Tất cả' : `${size} cụm`}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Drill Card vs Finished Summary */}
      {!isFinished && currentItem ? (
        <div>
          {/* Progress Hairline */}
          <div className="h-1.5 w-full bg-slate-200/80 rounded-full overflow-hidden mb-5">
            <div
              className="h-full bg-indigo-600 transition-all duration-200"
              style={{
                width: `${Math.round(((currentIndex + (isAnswered ? 1 : 0)) / deck.length) * 100)}%`,
              }}
            />
          </div>

          <article className="stationery-card rounded-2xl p-6 sm:p-8">
            {/* Unboxed Metadata Line */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-7 border-b border-slate-100 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">
                  Cụm{' '}
                  <span className="font-mono tabular-nums">
                    {String(currentIndex + 1).padStart(2, '0')}/{String(deck.length).padStart(2, '0')}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-indigo-700">Unit {currentItem.unit}</span>
                <span aria-hidden="true">·</span>
                <span>{currentItem.category}</span>
              </div>

              <div className="flex items-center gap-3">
                <span>
                  Đúng{' '}
                  <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                    {stats.correct}
                  </span>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Chuỗi đúng{' '}
                  <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                    {streak}
                  </span>
                </span>
              </div>
            </div>

            {/* Big Crisp Fill-in-the-Blank Prompt */}
            <div className="text-center py-4 sm:py-6 mb-6">
              <div className="text-xs font-medium text-slate-500 mb-3">
                Chọn giới từ / tiểu từ điền vào chỗ trống
              </div>

              <div className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-slate-950 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
                {currentItem.stemBefore && <span>{currentItem.stemBefore}</span>}
                <span
                  aria-label="Chỗ trống cần điền"
                  className={`inline-flex items-center justify-center min-w-[116px] px-4 py-1 rounded-xl border-2 font-mono text-2xl sm:text-3xl transition-colors ${
                    isAnswered
                      ? isCorrect
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                        : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-dashed border-indigo-400 bg-indigo-50/60 text-indigo-700'
                  }`}
                >
                  {isAnswered ? currentItem.options[currentItem.correctIndex] : '______'}
                </span>
                {currentItem.stemAfter && <span>{currentItem.stemAfter}</span>}
              </div>

              {(currentItem.cue || (showMeaningHint && !isAnswered)) && (
                <p className="mt-3.5 text-sm text-slate-600">
                  Nghĩa:{' '}
                  <span className="font-medium text-slate-800">
                    {currentItem.cue ?? currentItem.meaning}
                  </span>
                </p>
              )}
            </div>

            {/* 2x2 Grid of 4 Multiple-Choice Options */}
            <div
              role="radiogroup"
              aria-label="Chọn giới từ đúng"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {currentItem.options.map((opt, idx) => {
                const isChosen = chosenIndex === idx;
                const isRight = idx === currentItem.correctIndex;

                let btnStyle =
                  'border-slate-200 bg-white hover:border-indigo-400 hover:bg-indigo-50/40 text-slate-900';
                let letterStyle = 'bg-slate-100 text-slate-700 border-slate-200';
                let statusText: string | null = null;

                if (isAnswered) {
                  if (isRight) {
                    btnStyle = 'border-emerald-600 bg-emerald-50/80 text-emerald-950';
                    letterStyle = 'bg-emerald-600 text-white border-emerald-600';
                    statusText = 'Đáp án đúng';
                  } else if (isChosen) {
                    btnStyle = 'border-rose-600 bg-rose-50/80 text-rose-950';
                    letterStyle = 'bg-rose-600 text-white border-rose-600';
                    statusText = 'Bạn đã chọn';
                  } else {
                    btnStyle = 'border-slate-200 bg-white text-slate-400 opacity-70';
                    letterStyle = 'bg-slate-100 text-slate-400 border-slate-200';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    role="radio"
                    aria-checked={isChosen}
                    disabled={isAnswered}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[60px] px-4 py-3.5 rounded-xl border-2 text-left flex items-center justify-between gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${btnStyle} ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`w-7 h-7 rounded-lg border text-xs font-mono font-semibold flex items-center justify-center shrink-0 ${letterStyle}`}
                      >
                        {OPTION_LETTERS[idx]}
                      </span>
                      <span className="font-mono text-base sm:text-lg font-semibold">
                        {opt}
                      </span>
                    </div>

                    {statusText && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${
                          isRight ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {isRight ? (
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <XCircle className="w-4 h-4" aria-hidden="true" />
                        )}
                        {statusText}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation & Example */}
            {isAnswered && (
              <section
                aria-label="Giải thích cụm từ"
                className="mt-6 pt-6 border-t border-slate-200"
              >
                <div
                  className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl border mb-4 ${
                    isCorrect
                      ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
                      : 'bg-rose-50/80 border-rose-200 text-rose-950'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <StudyMascot variant={isCorrect ? 'correct' : 'hint'} size="sm" />
                    <div>
                      <div className="text-sm font-semibold flex items-center gap-1.5">
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                            <span>Chính xác! {currentItem.fullPhrase}</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                            <span>
                              Đáp án đúng là “{currentItem.options[currentItem.correctIndex]}” → {currentItem.fullPhrase}
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-medium mt-0.5 opacity-90">
                        Nghĩa: {currentItem.meaning}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:translate-y-px rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all whitespace-nowrap shrink-0"
                  >
                    {isLast ? 'Xem tổng kết' : 'Cụm tiếp theo'}
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
                  <p className="font-serif text-sm sm:text-base text-slate-900">
                    “{currentItem.example}”
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600">
                    {currentItem.exampleVi}
                  </p>
                  {currentItem.note && (
                    <div className="pt-2 border-t border-slate-200/80 flex items-start gap-2 text-xs sm:text-sm text-slate-800">
                      <Lightbulb className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        <strong className="font-semibold text-slate-900">Lưu ý đi thi: </strong>
                        {currentItem.note}
                      </span>
                    </div>
                  )}
                </div>
              </section>
            )}
          </article>
        </div>
      ) : (
        /* Completed Summary Card */
        <section
          aria-label="Tổng kết lượt điền nhanh"
          className="stationery-card rounded-2xl p-6 sm:p-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <StudyMascot
                variant={stats.score10 >= 6.5 ? 'correct' : 'hint'}
                size="md"
              />
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">
                  Hoàn thành lượt điền nhanh · Chuỗi đúng dài nhất:{' '}
                  <span className="font-mono font-semibold text-indigo-700 tabular-nums">
                    {bestStreak}
                  </span>
                </p>
                <h2 className="text-2xl font-bold text-slate-900">
                  Xếp loại: {getGradeLabel(stats.score10)}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Đúng {stats.correct}/{deck.length} cụm ({stats.accuracy}%)
                </p>
              </div>
            </div>

            <div className="flex items-baseline gap-1 shrink-0">
              <span className="text-4xl font-bold font-mono text-indigo-600 tabular-nums">
                {stats.score10.toFixed(1)}
              </span>
              <span className="text-lg font-mono text-slate-400">/10</span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {stats.missed.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  resetRound(
                    Date.now(),
                    stats.missed.map((m) => m.phraseId)
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Ôn lại ngay {stats.missed.length} cụm vừa nhầm
              </button>
            )}
            <button
              type="button"
              onClick={() => resetRound(Date.now(), undefined)}
              className="px-4 py-2.5 text-sm font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors whitespace-nowrap"
            >
              Trộn lượt mới
            </button>
          </div>

          {stats.missed.length > 0 && (
            <div className="mt-7 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-semibold text-slate-900 mb-3">
                Các cụm bạn vừa nhầm ({stats.missed.length})
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {stats.missed.map((item) => (
                  <div key={item.id} className="p-4 bg-white">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-mono font-bold text-slate-900">
                        {item.fullPhrase}
                      </span>
                      <span className="text-xs text-slate-500">Unit {item.unit}</span>
                    </div>
                    <p className="text-sm text-indigo-800 font-medium mt-0.5">
                      {item.meaning}
                    </p>
                    <p className="font-serif text-sm text-slate-700 mt-1 italic">
                      “{item.example}”
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
