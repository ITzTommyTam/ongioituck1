import React, { useMemo, useState } from 'react';
import { ArrowRight, Trash2 } from 'lucide-react';
import { QUESTIONS } from '../data/questions';
import { UserProgress } from '../types/exam';
import { QuestionCard } from './QuestionCard';
import { StudyMascot } from './StudyMascot';

interface MistakesViewProps {
  progress: UserProgress;
  onPracticeCollection: (type: 'mistakes' | 'bookmarks') => void;
  onRemoveMistake: (questionId: string) => void;
  onToggleBookmark: (questionId: string) => void;
  onGoPractice: () => void;
}

type CollectionTab = 'mistakes' | 'bookmarks';

export const MistakesView: React.FC<MistakesViewProps> = ({
  progress,
  onPracticeCollection,
  onRemoveMistake,
  onToggleBookmark,
  onGoPractice,
}) => {
  const [tab, setTab] = useState<CollectionTab>('mistakes');

  const mistakeQuestions = useMemo(
    () => QUESTIONS.filter((q) => progress.mistakeIds.includes(q.id)),
    [progress.mistakeIds]
  );

  const bookmarkedQuestions = useMemo(
    () => QUESTIONS.filter((q) => progress.bookmarkedIds.includes(q.id)),
    [progress.bookmarkedIds]
  );

  const activeList = tab === 'mistakes' ? mistakeQuestions : bookmarkedQuestions;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Tự động lưu trên trình duyệt · Làm đúng lại sẽ tự xóa khỏi danh sách câu sai
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Kho câu hay sai &amp; Đã đánh dấu
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Xem lại ngay giải thích chi tiết của những câu bạn từng nhầm hoặc đánh dấu, sau đó tạo bài luyện tập riêng để nắm chắc 100%.
          </p>
        </div>

        {activeList.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeCollection(tab)}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
          >
            Ôn lại ngay ({activeList.length} câu)
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Segmented Switcher */}
      <div className="mb-6 inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        <button
          type="button"
          onClick={() => setTab('mistakes')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'mistakes'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Câu từng làm sai ({mistakeQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('bookmarks')}
          className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
            tab === 'bookmarks'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Câu đã đánh dấu ({bookmarkedQuestions.length})
        </button>
      </div>

      {/* Empty State vs List */}
      {activeList.length === 0 ? (
        <div className="stationery-card rounded-2xl p-10 text-center max-w-xl mx-auto">
          <div className="flex justify-center mb-4">
            <StudyMascot
              variant={tab === 'mistakes' ? 'correct' : 'hint'}
              size="lg"
            />
          </div>
          <h2 className="text-base font-semibold text-slate-900">
            {tab === 'mistakes'
              ? 'Chưa có câu làm sai nào cần khắc phục'
              : 'Bạn chưa đánh dấu câu hỏi nào'}
          </h2>
          <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
            {tab === 'mistakes'
              ? 'Khi bạn luyện tập hoặc thi thử, các câu trả lời chưa đúng sẽ tự động được gom vào đây kèm lời giải chi tiết.'
              : 'Nhấn nút “Đánh dấu” ở góc trên mỗi câu hỏi khi làm bài để lưu các cấu trúc khó vào đây.'}
          </p>
          <button
            type="button"
            onClick={onGoPractice}
            className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:translate-y-px rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all"
          >
            Bắt đầu luyện tập ngay
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {activeList.map((q, idx) => (
            <div key={q.id} className="space-y-2">
              {tab === 'mistakes' && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => onRemoveMistake(q.id)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-emerald-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Đã nhớ kỹ — Xóa khỏi danh sách sai
                  </button>
                </div>
              )}
              <QuestionCard
                question={q}
                index={idx}
                total={activeList.length}
                selectedOption={q.correctIndex}
                showFeedback={true}
                isBookmarked={progress.bookmarkedIds.includes(q.id)}
                onSelectOption={() => {}}
                onToggleBookmark={() => onToggleBookmark(q.id)}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
