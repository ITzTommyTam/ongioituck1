import React from 'react';

export type AppTab = 'practice' | 'quick_drill' | 'mock_exam' | 'handbook' | 'mistakes';

interface TopBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  onQuickStart: () => void;
  mistakeCount: number;
}

const NAV_ITEMS: { id: AppTab; label: string }[] = [
  { id: 'practice', label: 'Luyện tập' },
  { id: 'quick_drill', label: 'Điền nhanh' },
  { id: 'mock_exam', label: 'Thi thử' },
  { id: 'handbook', label: 'Sổ tay ôn' },
  { id: 'mistakes', label: 'Câu hay sai' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onQuickStart,
  mistakeCount,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-indigo-100/90">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('practice')}
          className="text-lg font-bold tracking-tight text-slate-900 hover:text-indigo-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded"
        >
          Ôn Thi Giới Từ
        </button>

        {/* Zone 2: Clean single-line text nav links (desktop) */}
        <nav aria-label="Điều hướng chính" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            const displayLabel =
              item.id === 'mistakes' && mistakeCount > 0
                ? `${item.label} (${mistakeCount})`
                : item.label;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded ${
                  isActive
                    ? 'text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {displayLabel}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[19px] h-[2.5px] rounded-full bg-indigo-600"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onQuickStart}
            className="px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:translate-y-px rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
          >
            Làm đề nhanh
          </button>
        </div>
      </div>

      {/* Compact Mobile Nav Bar (total header height stays <13% of mobile viewport) */}
      <nav
        aria-label="Điều hướng di động"
        className="flex md:hidden items-center justify-between gap-1 overflow-x-auto border-t border-slate-100 bg-white px-2"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`min-h-[44px] px-1.5 text-[11px] font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                isActive
                  ? 'border-indigo-600 text-indigo-700 font-semibold'
                  : 'border-transparent text-slate-600'
              }`}
            >
              {item.id === 'mistakes' && mistakeCount > 0
                ? `${item.label} (${mistakeCount})`
                : item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
