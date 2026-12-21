export type UnitId = 1 | 2 | 3 | 4;

export type QuestionFormat =
  | 'fill_blank'
  | 'cloze'
  | 'synonym_antonym'
  | 'error_id'
  | 'confusable_rewrite';

export interface UnitMeta {
  id: UnitId;
  title: string;
  subtitle: string;
  description: string;
}

export interface FormatMeta {
  id: QuestionFormat;
  label: string;
  shortLabel: string;
  description: string;
}

export interface PhraseEntry {
  id: string;
  unit: UnitId;
  phrase: string;
  preposition: string;
  meaning: string;
  category: 'Giới từ đi kèm' | 'Cụm động từ' | 'Thành ngữ' | 'Từ nối & Cụm cố định';
  example: string;
  exampleVi: string;
  note?: string;
}

export interface ConfusablePair {
  id: string;
  title: string;
  units: UnitId[];
  left: {
    phrase: string;
    meaning: string;
    usage: string;
    example: string;
  };
  right: {
    phrase: string;
    meaning: string;
    usage: string;
    example: string;
  };
  examTip: string;
}

export interface QuestionExplanation {
  structure: string;
  meaning: string;
  translation: string;
  reasoning: string;
  distractorNotes: string[];
  tip: string;
}

export interface ExamQuestion {
  id: string;
  unit: UnitId;
  format: QuestionFormat;
  phraseId: string;
  subLabel?: string;
  passageId?: string;
  passageTitle?: string;
  passageText?: string;
  blankNumber?: number;
  prompt: string;
  underlinedTarget?: string;
  errorSegments?: { label: 'A' | 'B' | 'C' | 'D'; text: string }[];
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: QuestionExplanation;
}

export type SessionMode = 'practice' | 'mock_exam';

export interface QuizSessionConfig {
  mode: SessionMode;
  units: UnitId[];
  formats: QuestionFormat[];
  questionCount: number;
  onlyMistakes?: boolean;
  onlyBookmarks?: boolean;
  timeLimitSeconds?: number;
  seed?: number;
}

export interface UserProgress {
  answeredIds: string[];
  correctIds: string[];
  mistakeIds: string[];
  bookmarkedIds: string[];
  completedSessions: number;
  bestMockScore: number | null;
}

export interface UnitBreakdown {
  unit: UnitId;
  correct: number;
  total: number;
  accuracy: number;
}

export interface FormatBreakdown {
  format: QuestionFormat;
  correct: number;
  total: number;
  accuracy: number;
}

export interface QuizResult {
  total: number;
  answered: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  score10: number;
  accuracy: number;
  byUnit: UnitBreakdown[];
  byFormat: FormatBreakdown[];
  missedQuestionIds: string[];
}
