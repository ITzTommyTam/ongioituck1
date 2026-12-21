import React, { useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { QuizSessionConfig, UserProgress } from '../types/exam';
import { StudyMascot } from './StudyMascot';

interface MockExamSetupViewProps {
  progress: UserProgress;
  onStartMockExam: (config: QuizSessionConfig) => void;
}

interface ExamPreset {
  id: string;
  title: string;
  questionCount: number;
  minutes: number;
  description: string;
  recommended?: boolean;
}

const EXAM_PRESETS: ExamPreset[] = [
  {
    id: 'standard',
    title: 'Đề thi thử tiêu chuẩn',
    questionCount: 20,
    minutes: 15,
    description:
      'Phối trộn đầy đủ cả 4 Unit và 5 dạng bài thi (gồm đoạn văn đục lỗ, đồng/trái nghĩa, tìm lỗi sai và bẫy dễ nhầm).',
    recommended: true,
  },
  {
    id: 'sprint',
    title: 'Kiểm tra nhanh 10 phút',
    questionCount: 12,
    minutes: 10,
    description:
      'Phù hợp để rà soát phản xạ chọn giới từ trước giờ kiểm tra 15 phút trên lớp.',
  },
  {
    id: 'comprehensive',
    title: 'Tổng ôn toàn diện 40 câu',
    questionCount: 40,
    minutes: 30,
    description:
      'Độ dài tương đương một đề chuyên đề đầy đủ để đánh giá sức bền và phát hiện lỗ hổng kiến thức ở từng Unit.',
  },
];

export const MockExamSetupView: React.FC<MockExamSetupViewProps> = ({
  progress,
  onStartMockExam,
}) => {
  const [selectedId, setSelectedId] = useState<string>('standard');
  const activePreset =
    EXAM_PRESETS.find((p) => p.id === selectedId) ?? EXAM_PRESETS[0];

  const handleStart = () => {
    onStartMockExam({
      mode: 'mock_exam',
      units: [1, 2, 3, 4],
      formats: [
        'fill_blank',
        'cloze',
        'synonym_antonym',
        'error_id',
        'confusable_rewrite',
      ],
      questionCount: activePreset.questionCount,
      timeLimitSeconds: activePreset.minutes * 60,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="mb-8 pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Mô phỏng phòng thi · Thang điểm 10 · Giải thích chi tiết sau khi nộp bài
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Thi thử bấm giờ chuyên đề Giới từ (Unit 1–4)
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Trong chế độ thi thử, đáp án được ẩn cho đến khi bạn nộp bài hoặc hết giờ. Bạn có thể chuyển qua lại giữa các câu bằng bảng câu hỏi và đánh dấu câu phân vân.
          </p>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-left sm:text-right">
            <div className="text-xs text-slate-500">Điểm thi thử cao nhất</div>
            <div className="text-2xl font-bold font-mono text-slate-900 tabular-nums">
              {progress.bestMockScore !== null ? progress.bestMockScore.toFixed(1) : '—'}
              <span className="text-sm font-normal text-slate-400">/10</span>
            </div>
          </div>
          <StudyMascot variant="exam" size="md" />
        </div>
      </div>

      <div className="stationery-card rounded-2xl p-6 sm:p-8">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          Chọn cấu trúc đề thi thử
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {EXAM_PRESETS.map((preset) => {
            const isSelected = preset.id === selectedId;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedId(preset.id)}
                className={`text-left p-5 rounded-xl border transition-colors flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/40'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div>
                  <div className="text-xs font-mono text-blue-700 font-semibold tabular-nums mb-1.5">
                    {preset.questionCount} câu · {preset.minutes} phút
                    {preset.recommended ? ' · Đề xuất' : ''}
                  </div>
                  <div className="text-base font-semibold text-slate-900">
                    {preset.title}
                  </div>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">
                    {preset.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600">
            <Clock className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span>
              Đề đã chọn: <strong className="text-slate-900">{activePreset.questionCount} câu</strong> trong{' '}
              <strong className="text-slate-900">{activePreset.minutes} phút</strong> · Tự động lưu các câu sai để ôn lại.
            </span>
          </div>

          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 active:translate-y-px rounded-xl shadow-[0_2px_0_0_#3730A3] transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-600"
          >
            Bắt đầu làm bài thi
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
