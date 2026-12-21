import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import studyHeroImg from '../assets/images/chibi_study_hero_1797853237563.jpg';
import correctCheerImg from '../assets/images/chibi_correct_cheer_1797853237748.jpg';
import thinkingHintImg from '../assets/images/chibi_thinking_hint_1797853238621.jpg';
import examFocusImg from '../assets/images/chibi_exam_focus_1797853247454.jpg';

export type MascotVariant = 'study' | 'correct' | 'hint' | 'exam';

const MASCOT_ASSETS: Record<
  MascotVariant,
  { src: string; alt: string; bgClass: string; borderClass: string }
> = {
  study: {
    src: studyHeroImg,
    alt: 'Minh họa học sinh ngồi bàn học tiếng Anh',
    bgClass: 'bg-white',
    borderClass: 'border-indigo-100',
  },
  correct: {
    src: correctCheerImg,
    alt: 'Minh họa học sinh vui mừng khi trả lời đúng',
    bgClass: 'bg-[#EFFDF5]',
    borderClass: 'border-emerald-200',
  },
  hint: {
    src: thinkingHintImg,
    alt: 'Minh họa học sinh cầm bút nhớ xem lại ngữ pháp',
    bgClass: 'bg-[#F8E2DB]',
    borderClass: 'border-rose-200',
  },
  exam: {
    src: examFocusImg,
    alt: 'Minh họa học sinh tập trung làm bài thi bấm giờ',
    bgClass: 'bg-white',
    borderClass: 'border-indigo-100',
  },
};

interface StudyMascotProps {
  variant: MascotVariant;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-14 h-14 rounded-xl',
  md: 'w-20 h-20 rounded-2xl',
  lg: 'w-28 h-28 rounded-2xl',
};

export const StudyMascot: React.FC<StudyMascotProps> = ({
  variant,
  size = 'md',
  className = '',
}) => {
  const [failed, setFailed] = useState(false);
  const asset = MASCOT_ASSETS[variant];

  return (
    <div
      className={`overflow-hidden border shrink-0 flex items-center justify-center ${asset.bgClass} ${asset.borderClass} ${SIZE_MAP[size]} ${className}`}
    >
      {!failed ? (
        <img
          src={asset.src}
          alt={asset.alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover select-none"
        />
      ) : (
        <BookOpen className="w-6 h-6 text-indigo-500" aria-hidden="true" />
      )}
    </div>
  );
};
