import React from 'react';
import { Bookmark, CheckCircle2, Lightbulb, XCircle } from 'lucide-react';
import { QUESTION_FORMATS } from '../data/phrases';
import { ExamQuestion } from '../types/exam';
import { StudyMascot } from './StudyMascot';

interface QuestionCardProps {
  question: ExamQuestion;
  index: number;
  total: number;
  selectedOption?: number;
  showFeedback: boolean;
  isBookmarked: boolean;
  onSelectOption: (optionIndex: number) => void;
  onToggleBookmark: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function renderHighlightedPassage(passageText: string, activeBlank?: number) {
  const parts = passageText.split(/(\(\d+\)\s*______)/g);
  return parts.map((part, i) => {
    const match = part.match(/^\((\d+)\)\s*______$/);
    if (!match) return <React.Fragment key={i}>{part}</React.Fragment>;
    const num = Number(match[1]);
    const isActive = num === activeBlank;
    return (
      <span
        key={i}
        className={`inline-block px-1.5 mx-0.5 rounded font-mono text-sm align-baseline ${
          isActive
            ? 'bg-blue-700 text-white font-semibold'
            : 'bg-slate-200/80 text-slate-700 font-medium'
        }`}
      >
        ({num}) _____
      </span>
    );
  });
}

function renderPromptText(question: ExamQuestion) {
  const lines = question.prompt.split('\n');

  return (
    <div className="space-y-2.5">
      {lines.map((line, lineIdx) => {
        // Error identification segments: highlight [A] ..., [B] ..., [C] ..., [D] ...
        if (question.format === 'error_id' && line.includes('[A]')) {
          const segments = line.split(/(\[[A-D]\]\s+[^[]+)/g);
          return (
            <p
              key={lineIdx}
              className="font-serif text-lg sm:text-[19px] leading-relaxed text-slate-900"
            >
              {segments.map((seg, segIdx) => {
                const match = seg.match(/^\[([A-D])\]\s+(.*)$/);
                if (!match) return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
                const letter = match[1];
                const rest = match[2];
                const targetObj = question.errorSegments?.find((s) => s.label === letter);
                if (targetObj && rest.startsWith(targetObj.text)) {
                  const remainder = rest.slice(targetObj.text.length);
                  return (
                    <React.Fragment key={segIdx}>
                      <span className="font-sans text-xs font-bold text-blue-700 mr-1">
                        ({letter})
                      </span>
                      <span className="underline decoration-2 decoration-blue-600/80 underline-offset-4 font-medium text-slate-950">
                        {targetObj.text}
                      </span>
                      {remainder}
                    </React.Fragment>
                  );
                }
                return <React.Fragment key={segIdx}>{seg}</React.Fragment>;
              })}
            </p>
          );
        }

        // Synonym / Antonym underlined target phrase
        if (
          question.format === 'synonym_antonym' &&
          question.underlinedTarget &&
          line.includes(question.underlinedTarget)
        ) {
          const idx = line.indexOf(question.underlinedTarget);
          const before = line.slice(0, idx);
          const target = line.slice(idx, idx + question.underlinedTarget.length);
          const after = line.slice(idx + question.underlinedTarget.length);
          return (
            <p
              key={lineIdx}
              className="font-serif text-lg sm:text-[19px] leading-relaxed text-slate-900"
            >
              {before}
              <span className="underline decoration-2 decoration-blue-700 underline-offset-4 font-semibold text-slate-950">
                {target}
              </span>
              {after}
            </p>
          );
        }

        // Instruction line vs Exam sentence
        const isInstructionLine =
          lineIdx === 0 &&
          lines.length > 1 &&
          (line.startsWith('Mark the letter') ||
            line.startsWith('Chọn') ||
            line.startsWith('Tìm'));

        if (isInstructionLine) {
          return (
            <p key={lineIdx} className="text-sm font-medium text-slate-600">
              {line}
            </p>
          );
        }

        return (
          <p
            key={lineIdx}
            className="font-serif text-lg sm:text-[19px] leading-relaxed text-slate-900"
          >
            {line}
          </p>
        );
      })}
    </div>
  );
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  index,
  total,
  selectedOption,
  showFeedback,
  isBookmarked,
  onSelectOption,
  onToggleBookmark,
}) => {
  const formatMeta = QUESTION_FORMATS.find((f) => f.id === question.format);
  const isAnswered = typeof selectedOption === 'number';
  const isCorrect = isAnswered && selectedOption === question.correctIndex;

  return (
    <article className="stationery-card rounded-2xl p-6 sm:p-8">
      {/* Unboxed Clean Metadata Row */}
      <div className="flex items-center justify-between gap-4 pb-4 mb-6 border-b border-slate-100">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-slate-500">
          <span className="font-semibold text-slate-900">
            Câu{' '}
            <span className="font-mono tabular-nums">
              {String(index + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
            </span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-blue-700 font-semibold">Unit {question.unit}</span>
          <span aria-hidden="true">·</span>
          <span>{formatMeta?.shortLabel ?? question.format}</span>
          {question.subLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-slate-700">{question.subLabel}</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-pressed={isBookmarked}
          aria-label={isBookmarked ? 'Bỏ đánh dấu câu hỏi này' : 'Đánh dấu câu hỏi để xem lại'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
            isBookmarked
              ? 'bg-amber-50 text-amber-800 border border-amber-200'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-transparent'
          }`}
        >
          <Bookmark
            className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-500 text-amber-600' : ''}`}
            aria-hidden="true"
          />
          {isBookmarked ? 'Đã đánh dấu' : 'Đánh dấu'}
        </button>
      </div>

      {/* Cloze Passage Container when applicable */}
      {question.passageText && (
        <div className="mb-6 p-5 bg-slate-50 border border-slate-200 rounded-lg">
          {question.passageTitle && (
            <div className="text-xs font-semibold text-slate-700 mb-2.5">
              {question.passageTitle}
            </div>
          )}
          <p className="font-serif text-base sm:text-[17px] leading-relaxed text-slate-800">
            {renderHighlightedPassage(question.passageText, question.blankNumber)}
          </p>
        </div>
      )}

      {/* Question Prompt */}
      <div className="mb-6">{renderPromptText(question)}</div>

      {/* 4 Answer Options */}
      <div role="radiogroup" aria-label="Các lựa chọn đáp án" className="space-y-3">
        {question.options.map((opt, optIdx) => {
          const isChosen = selectedOption === optIdx;
          const isRightOption = optIdx === question.correctIndex;

          let containerClasses =
            'border-slate-200 bg-white hover:border-blue-400 hover:bg-slate-50 text-slate-900';
          let letterClasses = 'bg-slate-100 text-slate-700 border-slate-200';
          let statusLabel: string | null = null;

          if (showFeedback) {
            if (isRightOption) {
              containerClasses = 'border-emerald-600 bg-emerald-50/70 text-emerald-950';
              letterClasses = 'bg-emerald-600 text-white border-emerald-600';
              statusLabel = 'Đáp án đúng';
            } else if (isChosen && !isRightOption) {
              containerClasses = 'border-rose-600 bg-rose-50/70 text-rose-950';
              letterClasses = 'bg-rose-600 text-white border-rose-600';
              statusLabel = 'Bạn đã chọn';
            } else {
              containerClasses = 'border-slate-200 bg-white text-slate-500 opacity-75';
              letterClasses = 'bg-slate-100 text-slate-400 border-slate-200';
            }
          } else if (isChosen) {
            containerClasses = 'border-blue-700 bg-blue-50/60 text-slate-950';
            letterClasses = 'bg-blue-700 text-white border-blue-700';
          }

          return (
            <button
              key={optIdx}
              type="button"
              role="radio"
              aria-checked={isChosen}
              disabled={showFeedback}
              onClick={() => onSelectOption(optIdx)}
              className={`w-full min-h-[52px] text-left px-4 py-3.5 rounded-lg border transition-colors flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${containerClasses} ${
                showFeedback ? 'cursor-default' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`w-7 h-7 rounded-md border text-xs font-mono font-semibold flex items-center justify-center shrink-0 ${letterClasses}`}
                >
                  {OPTION_LETTERS[optIdx]}
                </span>
                <span className="text-sm sm:text-base font-medium leading-snug">
                  {opt}
                </span>
              </div>

              {statusLabel && (
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 ${
                    isRightOption ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {isRightOption ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                  )}
                  {statusLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Detailed Vietnamese Explanation Panel */}
      {showFeedback && (
        <section
          aria-label="Giải thích chi tiết"
          className="mt-7 pt-6 border-t border-slate-200"
        >
          {/* Explicit Dual-Coded Status Banner with Study Companion */}
          <div
            className={`flex items-center justify-between gap-4 px-4 py-3.5 rounded-xl border mb-5 ${
              isCorrect
                ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                : 'bg-rose-50/80 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <StudyMascot
                variant={isCorrect ? 'correct' : 'hint'}
                size="sm"
              />
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Chính xác! Đáp án là {OPTION_LETTERS[question.correctIndex]}.</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                      <span>
                        {isAnswered
                          ? `Chưa chính xác — Đáp án đúng là ${OPTION_LETTERS[question.correctIndex]} (${question.options[question.correctIndex]}).`
                          : `Chưa trả lời — Đáp án đúng là ${OPTION_LETTERS[question.correctIndex]} (${question.options[question.correctIndex]}).`}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs opacity-80 mt-0.5">
                  {isCorrect
                    ? 'Làm tốt lắm! Xem nhanh công thức bên dưới để nhớ lâu hơn.'
                    : 'Đừng lo, xem kỹ phân tích và mẹo nhớ bên dưới để tránh bẫy lần sau nhé.'}
                </p>
              </div>
            </div>
            <span className="text-xs font-medium text-slate-600 hidden sm:inline shrink-0">
              Giải thích chi tiết
            </span>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
            {/* 1. Formula & Meaning */}
            <div>
              <div className="text-xs font-semibold text-slate-500 mb-1">
                Cấu trúc &amp; Nghĩa trọng tâm
              </div>
              <div className="text-sm sm:text-base text-slate-900">
                <span className="font-mono font-semibold text-blue-800">
                  {question.explanation.structure}
                </span>
                <span className="text-slate-400 mx-2">—</span>
                <span className="font-medium">{question.explanation.meaning}</span>
              </div>
            </div>

            {/* 2. Translation */}
            <div className="pt-3 border-t border-slate-200/80">
              <div className="text-xs font-semibold text-slate-500 mb-1">
                Dịch nghĩa hoàn chỉnh
              </div>
              <p className="text-sm text-slate-800 leading-relaxed italic">
                “{question.explanation.translation}”
              </p>
            </div>

            {/* 3. Reasoning + Distractor Elimination */}
            <div className="pt-3 border-t border-slate-200/80">
              <div className="text-xs font-semibold text-slate-500 mb-1.5">
                Phân tích &amp; Loại trừ đáp án sai
              </div>
              <p className="text-sm text-slate-800 leading-relaxed mb-2.5">
                {question.explanation.reasoning}
              </p>
              <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700">
                {question.explanation.distractorNotes.map((note, idx) => (
                  <li key={idx} className="leading-relaxed pl-3 relative before:content-['•'] before:absolute before:left-0 before:text-slate-400">
                    {note}
                  </li>
                ))}
              </ul>
            </div>

            {/* 4. Memory Hook / Exam Tip */}
            <div className="pt-3 border-t border-slate-200/80 flex items-start gap-2.5">
              <Lightbulb className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                <span className="font-semibold text-slate-900">Mẹo nhớ đi thi: </span>
                {question.explanation.tip}
              </div>
            </div>
          </div>
        </section>
      )}
    </article>
  );
};
