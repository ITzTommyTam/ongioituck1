import React, { useEffect, useMemo, useState } from 'react';
import { FileImage, RotateCw, Search, X } from 'lucide-react';
import { CONFUSABLE_PAIRS, PHRASES, UNITS } from '../data/phrases';
import { PhraseEntry, UnitId } from '../types/exam';
import { filterPhrases } from '../utils/quizEngine';

interface HandbookViewProps {
  onPracticeUnit: (unit: UnitId) => void;
}

type HandbookMode = 'phrases' | 'pairs';

const CATEGORIES: Array<PhraseEntry['category'] | 'all'> = [
  'all',
  'Giới từ đi kèm',
  'Cụm động từ',
  'Thành ngữ',
  'Từ nối & Cụm cố định',
];

const ORIGINAL_SHEET_PATH = `${import.meta.env.BASE_URL}assets/aistudio/2aOboRL3piZCb6Z3LpYeuUY269DlPI4SROxMfyzI_80b1a401.jpg`;

export const HandbookView: React.FC<HandbookViewProps> = ({ onPracticeUnit }) => {
  const [subTab, setSubTab] = useState<HandbookMode>('phrases');
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<PhraseEntry['category'] | 'all'>('all');
  const [query, setQuery] = useState('');
  const [showOriginalSheet, setShowOriginalSheet] = useState(false);
  const [sheetRotation, setSheetRotation] = useState<number>(-90);
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    if (!showOriginalSheet) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowOriginalSheet(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showOriginalSheet]);

  const filtered = useMemo(
    () => filterPhrases(PHRASES, unitFilter, categoryFilter, query),
    [unitFilter, categoryFilter, query]
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Tổng hợp đầy đủ từ tờ ôn tập · {PHRASES.length} cấu trúc · 4 Unit
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Sổ tay tra cứu Giới từ &amp; Bẫy dễ nhầm
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Tra nhanh nghĩa tiếng Việt, ví dụ câu chuẩn và ghi chú phân biệt cho toàn bộ cấu trúc trong Unit 1–4.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowOriginalSheet(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:border-slate-300 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <FileImage className="w-4 h-4 text-blue-700" aria-hidden="true" />
          Xem tờ tài liệu gốc
        </button>
      </div>

      {/* Sub-mode Segmented Switch */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg self-start">
          <button
            type="button"
            onClick={() => setSubTab('phrases')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'phrases'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bảng {PHRASES.length} cấu trúc
          </button>
          <button
            type="button"
            onClick={() => setSubTab('pairs')}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'pairs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {CONFUSABLE_PAIRS.length} cặp dễ nhầm hay ra thi
          </button>
        </div>

        {subTab === 'phrases' && (
          <div className="relative w-full md:w-80">
            <label htmlFor="handbook-search" className="sr-only">
              Tìm kiếm cấu trúc hoặc nghĩa tiếng Việt
            </label>
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="handbook-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm cụm từ, giới từ hoặc nghĩa..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>
        )}
      </div>

      {subTab === 'phrases' ? (
        <>
          {/* Unit & Category Filters */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setUnitFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                  unitFilter === 'all'
                    ? 'bg-blue-700 text-white border-blue-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                Tất cả Unit ({PHRASES.length})
              </button>
              {UNITS.map((u) => {
                const count = PHRASES.filter((p) => p.unit === u.id).length;
                const active = unitFilter === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => setUnitFilter(u.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-blue-700 text-white border-blue-700'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {u.title} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="category-filter" className="text-xs text-slate-500 whitespace-nowrap">
                Nhóm từ:
              </label>
              <select
                id="category-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as PhraseEntry['category'] | 'all')
                }
                className="text-xs font-medium bg-white border border-slate-200 rounded-md px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'Tất cả nhóm' : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Results Count + Quick Practice Unit CTA */}
          <div className="mb-4 flex items-center justify-between gap-4 text-xs text-slate-500">
            <span className="tabular-nums">
              Đang hiển thị <strong className="text-slate-900">{filtered.length}</strong> cấu trúc
            </span>
            {unitFilter !== 'all' && (
              <button
                type="button"
                onClick={() => onPracticeUnit(unitFilter)}
                className="font-semibold text-blue-700 hover:text-blue-800 whitespace-nowrap"
              >
                Luyện trắc nghiệm riêng Unit {unitFilter} →
              </button>
            )}
          </div>

          {/* Phrase List Table / Cards */}
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
              <p className="text-sm text-slate-600">
                Không tìm thấy cấu trúc nào khớp với từ khóa “{query}”.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setUnitFilter('all');
                  setCategoryFilter('all');
                }}
                className="mt-3 text-xs font-semibold text-blue-700 hover:text-blue-800"
              >
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="stationery-card rounded-2xl divide-y divide-slate-100 overflow-hidden">
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="p-5 hover:bg-slate-50/70 transition-colors grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-start"
                >
                  <div className="md:col-span-4">
                    <div className="text-xs text-slate-500 mb-1">
                      Unit {item.unit} · {item.category}
                    </div>
                    <div className="text-base font-bold text-slate-900 font-mono">
                      {item.phrase}
                    </div>
                    <div className="text-sm font-medium text-blue-800 mt-1">
                      {item.meaning}
                    </div>
                  </div>

                  <div className="md:col-span-8 space-y-1.5">
                    <p className="font-serif text-sm sm:text-[15px] text-slate-900 leading-relaxed">
                      {item.example}
                    </p>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {item.exampleVi}
                    </p>
                    {item.note && (
                      <p className="text-xs text-amber-900 bg-amber-50/70 border border-amber-200/80 rounded-md px-3 py-1.5 mt-2">
                        <strong className="font-semibold">Lưu ý đi thi: </strong>
                        {item.note}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Confusable Pairs Side-by-Side Comparison */
        <div className="space-y-5">
          {CONFUSABLE_PAIRS.map((pair) => (
            <article
              key={pair.id}
              className="bg-white border border-slate-200 rounded-xl p-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-4 border-b border-slate-100">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-mono">
                  {pair.title}
                </h2>
                <span className="text-xs text-slate-500">
                  {pair.units.map((u) => `Unit ${u}`).join(' · ')}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="font-mono text-sm font-bold text-blue-800">
                    {pair.left.phrase}
                  </div>
                  <div className="text-sm font-medium text-slate-900 mt-1">
                    {pair.left.meaning}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{pair.left.usage}</p>
                  <p className="font-serif text-sm text-slate-800 mt-2.5 italic">
                    “{pair.left.example}”
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="font-mono text-sm font-bold text-slate-900">
                    {pair.right.phrase}
                  </div>
                  <div className="text-sm font-medium text-slate-900 mt-1">
                    {pair.right.meaning}
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{pair.right.usage}</p>
                  <p className="font-serif text-sm text-slate-800 mt-2.5 italic">
                    “{pair.right.example}”
                  </p>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-800 bg-blue-50/50 border border-blue-200/70 rounded-lg px-4 py-2.5">
                <strong className="font-semibold text-blue-900">Mẹo phân biệt nhanh: </strong>
                {pair.examTip}
              </p>
            </article>
          ))}
        </div>
      )}

      {/* Original Uploaded Study Sheet Modal */}
      {showOriginalSheet && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Tờ tài liệu ôn tập gốc"
          className="fixed inset-0 z-50 bg-slate-950/70 flex items-center justify-center p-4"
          onClick={() => setShowOriginalSheet(false)}
        >
          <div
            className="bg-white border border-slate-200 rounded-xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Ảnh tờ tài liệu Preposition (Unit 1–4)
                </h2>
                <p className="text-xs text-slate-500">
                  Nhấn “Xoay 90°” nếu cần chỉnh hướng đọc ngang/dọc.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSheetRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  Xoay 90°
                </button>
                <button
                  type="button"
                  aria-label="Đóng xem ảnh gốc"
                  onClick={() => setShowOriginalSheet(false)}
                  className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-auto bg-slate-100 flex items-center justify-center min-h-[420px]">
              {!imgError ? (
                <img
                  src={ORIGINAL_SHEET_PATH}
                  alt="Tờ tài liệu ôn tập Giới từ Tiếng Anh Unit 1 đến Unit 4"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="max-h-[70vh] max-w-full object-contain rounded shadow-sm transition-transform duration-200"
                  style={{ transform: `rotate(${sheetRotation}deg)` }}
                />
              ) : (
                <div className="text-center p-8 bg-white border border-slate-200 rounded-lg max-w-md">
                  <FileImage className="w-8 h-8 text-slate-400 mx-auto mb-2" aria-hidden="true" />
                  <p className="text-sm font-medium text-slate-900">
                    Không tải được ảnh tài liệu gốc
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Toàn bộ 87 cấu trúc từ tờ tài liệu đã được số hóa đầy đủ trong bảng Sổ tay ôn tập.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
