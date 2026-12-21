import {
  ExamQuestion,
  FormatBreakdown,
  PhraseEntry,
  QuestionFormat,
  QuizResult,
  QuizSessionConfig,
  UnitBreakdown,
  UnitId,
  UserProgress,
} from '../types/exam';

const STORAGE_KEY = 'onthi_gioitu_progress_v1';

export function createEmptyProgress(): UserProgress {
  return {
    answeredIds: [],
    correctIds: [],
    mistakeIds: [],
    bookmarkedIds: [],
    completedSessions: 0,
    bestMockScore: null,
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    return {
      answeredIds: Array.isArray(parsed.answeredIds) ? parsed.answeredIds : [],
      correctIds: Array.isArray(parsed.correctIds) ? parsed.correctIds : [],
      mistakeIds: Array.isArray(parsed.mistakeIds) ? parsed.mistakeIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      completedSessions:
        typeof parsed.completedSessions === 'number' ? parsed.completedSessions : 0,
      bestMockScore:
        typeof parsed.bestMockScore === 'number' ? parsed.bestMockScore : null,
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function shuffleWithSeed<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed >>> 0 || 1;
  const nextRand = () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function filterAvailableQuestions(
  allQuestions: readonly ExamQuestion[],
  config: Pick<QuizSessionConfig, 'units' | 'formats' | 'onlyMistakes' | 'onlyBookmarks'>,
  progress: UserProgress
): ExamQuestion[] {
  const unitSet = new Set<UnitId>(config.units);
  const formatSet = new Set<QuestionFormat>(config.formats);
  const mistakeSet = new Set<string>(progress.mistakeIds);
  const bookmarkSet = new Set<string>(progress.bookmarkedIds);

  return allQuestions.filter((q) => {
    if (unitSet.size > 0 && !unitSet.has(q.unit)) return false;
    if (formatSet.size > 0 && !formatSet.has(q.format)) return false;
    if (config.onlyMistakes && !mistakeSet.has(q.id)) return false;
    if (config.onlyBookmarks && !bookmarkSet.has(q.id)) return false;
    return true;
  });
}

/**
 * Builds an ordered list of questions for a session.
 * Keeps Cloze passage blanks grouped consecutively in natural (1 -> 2 -> 3 -> 4) order.
 */
export function buildQuizSession(
  allQuestions: readonly ExamQuestion[],
  config: QuizSessionConfig,
  progress: UserProgress
): ExamQuestion[] {
  const pool = filterAvailableQuestions(allQuestions, config, progress);
  if (pool.length === 0) return [];

  const seed = config.seed ?? Date.now();
  const nonCloze = pool.filter((q) => !q.passageId);
  const clozeMap = new Map<string, ExamQuestion[]>();

  for (const q of pool) {
    if (q.passageId) {
      const group = clozeMap.get(q.passageId) ?? [];
      group.push(q);
      clozeMap.set(q.passageId, group);
    }
  }

  const clozeGroups: ExamQuestion[][] = Array.from(clozeMap.values()).map((group) =>
    [...group].sort((a, b) => (a.blankNumber ?? 0) - (b.blankNumber ?? 0))
  );

  // Treat standalone questions as 1-item blocks and cloze passages as multi-item blocks
  const blocks: ExamQuestion[][] = [
    ...nonCloze.map((q) => [q]),
    ...clozeGroups,
  ];

  const shuffledBlocks = shuffleWithSeed(blocks, seed);
  const selected: ExamQuestion[] = [];
  const limit = Math.max(1, config.questionCount);

  for (const block of shuffledBlocks) {
    if (selected.length >= limit) break;
    if (selected.length + block.length <= limit) {
      selected.push(...block);
    } else if (block.length === 1) {
      selected.push(block[0]);
    }
  }

  // Fallback: if all remaining blocks were multi-blank cloze groups larger than remaining slots
  if (selected.length < Math.min(limit, pool.length)) {
    const selectedIds = new Set(selected.map((q) => q.id));
    for (const block of shuffledBlocks) {
      for (const q of block) {
        if (selected.length >= limit) break;
        if (!selectedIds.has(q.id)) {
          selected.push(q);
          selectedIds.add(q.id);
        }
      }
    }
  }

  return selected;
}

export function calculateQuizResult(
  questions: readonly ExamQuestion[],
  answers: Record<string, number>
): QuizResult {
  const total = questions.length;
  let answered = 0;
  let correct = 0;
  const missedQuestionIds: string[] = [];

  const unitMap = new Map<UnitId, { correct: number; total: number }>();
  const formatMap = new Map<QuestionFormat, { correct: number; total: number }>();

  for (const q of questions) {
    const unitStat = unitMap.get(q.unit) ?? { correct: 0, total: 0 };
    unitStat.total += 1;
    unitMap.set(q.unit, unitStat);

    const fmtStat = formatMap.get(q.format) ?? { correct: 0, total: 0 };
    fmtStat.total += 1;
    formatMap.set(q.format, fmtStat);

    const chosen = answers[q.id];
    if (typeof chosen === 'number') {
      answered += 1;
      if (chosen === q.correctIndex) {
        correct += 1;
        unitStat.correct += 1;
        fmtStat.correct += 1;
      } else {
        missedQuestionIds.push(q.id);
      }
    } else {
      missedQuestionIds.push(q.id);
    }
  }

  const unanswered = total - answered;
  const incorrect = answered - correct;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const score10 = total > 0 ? Math.round(((correct / total) * 10) * 100) / 100 : 0;

  const byUnit: UnitBreakdown[] = ([1, 2, 3, 4] as UnitId[])
    .filter((u) => unitMap.has(u))
    .map((u) => {
      const s = unitMap.get(u)!;
      return {
        unit: u,
        correct: s.correct,
        total: s.total,
        accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
      };
    });

  const formatOrder: QuestionFormat[] = [
    'fill_blank',
    'cloze',
    'synonym_antonym',
    'error_id',
    'confusable_rewrite',
  ];
  const byFormat: FormatBreakdown[] = formatOrder
    .filter((f) => formatMap.has(f))
    .map((f) => {
      const s = formatMap.get(f)!;
      return {
        format: f,
        correct: s.correct,
        total: s.total,
        accuracy: s.total > 0 ? Math.round((s.correct / s.total) * 100) : 0,
      };
    });

  return {
    total,
    answered,
    correct,
    incorrect,
    unanswered,
    score10,
    accuracy,
    byUnit,
    byFormat,
    missedQuestionIds,
  };
}

export function recordAnswerProgress(
  prev: UserProgress,
  questionId: string,
  isCorrect: boolean
): UserProgress {
  const answeredSet = new Set(prev.answeredIds);
  const correctSet = new Set(prev.correctIds);
  const mistakeSet = new Set(prev.mistakeIds);

  answeredSet.add(questionId);
  if (isCorrect) {
    correctSet.add(questionId);
    mistakeSet.delete(questionId);
  } else {
    mistakeSet.add(questionId);
  }

  return {
    ...prev,
    answeredIds: Array.from(answeredSet),
    correctIds: Array.from(correctSet),
    mistakeIds: Array.from(mistakeSet),
  };
}

export function toggleBookmark(prev: UserProgress, questionId: string): UserProgress {
  const set = new Set(prev.bookmarkedIds);
  if (set.has(questionId)) {
    set.delete(questionId);
  } else {
    set.add(questionId);
  }
  return {
    ...prev,
    bookmarkedIds: Array.from(set),
  };
}

export function removeMistake(prev: UserProgress, questionId: string): UserProgress {
  return {
    ...prev,
    mistakeIds: prev.mistakeIds.filter((id) => id !== questionId),
  };
}

export function recordSessionComplete(
  prev: UserProgress,
  mode: 'practice' | 'mock_exam',
  score10: number
): UserProgress {
  const bestMockScore =
    mode === 'mock_exam'
      ? prev.bestMockScore === null
        ? score10
        : Math.max(prev.bestMockScore, score10)
      : prev.bestMockScore;

  return {
    ...prev,
    completedSessions: prev.completedSessions + 1,
    bestMockScore,
  };
}

export function filterPhrases(
  phrases: readonly PhraseEntry[],
  unitFilter: UnitId | 'all',
  categoryFilter: PhraseEntry['category'] | 'all',
  searchQuery: string
): PhraseEntry[] {
  const normalized = searchQuery.trim().toLowerCase();
  return phrases.filter((p) => {
    if (unitFilter !== 'all' && p.unit !== unitFilter) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    if (!normalized) return true;
    return (
      p.phrase.toLowerCase().includes(normalized) ||
      p.meaning.toLowerCase().includes(normalized) ||
      p.preposition.toLowerCase().includes(normalized) ||
      p.example.toLowerCase().includes(normalized) ||
      (p.note?.toLowerCase().includes(normalized) ?? false)
    );
  });
}

export function formatTimeClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getGradeLabel(score10: number): string {
  if (score10 >= 9) return 'Xuất sắc';
  if (score10 >= 8) return 'Giỏi';
  if (score10 >= 6.5) return 'Khá';
  if (score10 >= 5) return 'Trung bình';
  return 'Cần ôn lại kỹ';
}

export function validateQuestionBank(
  questions: readonly ExamQuestion[],
  phrases: readonly PhraseEntry[]
): string[] {
  const errors: string[] = [];
  const phraseIds = new Set(phrases.map((p) => p.id));
  const seenQuestionIds = new Set<string>();

  for (const q of questions) {
    if (seenQuestionIds.has(q.id)) {
      errors.push(`Duplicate question id: ${q.id}`);
    }
    seenQuestionIds.add(q.id);

    if (!phraseIds.has(q.phraseId)) {
      errors.push(`Question ${q.id} references unknown phraseId: ${q.phraseId}`);
    }
    if (q.options.length !== 4) {
      errors.push(`Question ${q.id} does not have exactly 4 options`);
    }
    if (new Set(q.options.map((o) => o.trim().toLowerCase())).size !== 4) {
      errors.push(`Question ${q.id} has duplicate options`);
    }
    if (q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`Question ${q.id} has invalid correctIndex: ${q.correctIndex}`);
    }
    if (!q.explanation.structure.trim() || !q.explanation.reasoning.trim() || !q.explanation.translation.trim()) {
      errors.push(`Question ${q.id} has incomplete explanation`);
    }
    if (q.explanation.distractorNotes.length !== 3) {
      errors.push(`Question ${q.id} should explain all 3 wrong distractors`);
    }
  }

  return errors;
}
