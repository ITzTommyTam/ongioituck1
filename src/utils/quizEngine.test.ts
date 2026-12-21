import test from 'node:test';
import assert from 'node:assert/strict';
import { PHRASES } from '../data/phrases';
import { QUESTIONS } from '../data/questions';
import {
  buildQuizSession,
  calculateQuizResult,
  createEmptyProgress,
  filterPhrases,
  formatTimeClock,
  getGradeLabel,
  recordAnswerProgress,
  recordSessionComplete,
  removeMistake,
  toggleBookmark,
  validateQuestionBank,
} from './quizEngine';

test('question bank passes full structural and pedagogical integrity validation', () => {
  const errors = validateQuestionBank(QUESTIONS, PHRASES);
  assert.deepEqual(errors, []);
  assert.equal(QUESTIONS.length, 60);
  assert.ok(PHRASES.length >= 85, `Expected at least 85 phrases, got ${PHRASES.length}`);
});

test('every unit (1-4) and every exam format (5 types) has question coverage', () => {
  for (const unit of [1, 2, 3, 4] as const) {
    const unitQs = QUESTIONS.filter((q) => q.unit === unit);
    assert.ok(unitQs.length >= 12, `Unit ${unit} should have >=12 questions`);
  }

  const formats = [
    'fill_blank',
    'cloze',
    'synonym_antonym',
    'error_id',
    'confusable_rewrite',
  ] as const;
  for (const fmt of formats) {
    const fmtQs = QUESTIONS.filter((q) => q.format === fmt);
    assert.ok(fmtQs.length >= 8, `Format ${fmt} should have >=8 questions`);
  }
});

test('buildQuizSession filters by unit and format and keeps cloze passage blanks consecutive', () => {
  const progress = createEmptyProgress();
  const clozeSession = buildQuizSession(
    QUESTIONS,
    {
      mode: 'practice',
      units: [1, 2],
      formats: ['cloze'],
      questionCount: 8,
      seed: 42,
    },
    progress
  );

  assert.equal(clozeSession.length, 8);
  assert.ok(clozeSession.every((q) => q.format === 'cloze' && (q.unit === 1 || q.unit === 2)));

  // First 4 must share a passageId with blank numbers 1, 2, 3, 4 in order
  const firstPassage = clozeSession[0].passageId;
  assert.ok(firstPassage);
  for (let i = 0; i < 4; i++) {
    assert.equal(clozeSession[i].passageId, firstPassage);
    assert.equal(clozeSession[i].blankNumber, i + 1);
  }
});

test('calculateQuizResult computes Vietnamese 10-point score and unit/format breakdowns accurately', () => {
  const sample = QUESTIONS.slice(0, 10);
  const answers: Record<string, number> = {};
  // Answer first 7 correctly, 2 incorrectly, 1 unanswered
  for (let i = 0; i < 7; i++) {
    answers[sample[i].id] = sample[i].correctIndex;
  }
  answers[sample[7].id] = (sample[7].correctIndex + 1) % 4;
  answers[sample[8].id] = (sample[8].correctIndex + 2) % 4;

  const result = calculateQuizResult(sample, answers);
  assert.equal(result.total, 10);
  assert.equal(result.answered, 9);
  assert.equal(result.correct, 7);
  assert.equal(result.incorrect, 2);
  assert.equal(result.unanswered, 1);
  assert.equal(result.accuracy, 70);
  assert.equal(result.score10, 7);
  assert.equal(result.missedQuestionIds.length, 3);
  assert.equal(getGradeLabel(result.score10), 'Khá');
});

test('progress reducers track mistakes, mastery removal, bookmarks, and best mock score', () => {
  let state = createEmptyProgress();
  const qId = QUESTIONS[0].id;

  // Answer wrongly -> added to mistakeIds
  state = recordAnswerProgress(state, qId, false);
  assert.ok(state.answeredIds.includes(qId));
  assert.ok(state.mistakeIds.includes(qId));
  assert.ok(!state.correctIds.includes(qId));

  // Toggle bookmark on and off
  state = toggleBookmark(state, qId);
  assert.ok(state.bookmarkedIds.includes(qId));
  state = toggleBookmark(state, qId);
  assert.ok(!state.bookmarkedIds.includes(qId));

  // Answer correctly later -> cleared from mistakes and added to correctIds
  state = recordAnswerProgress(state, qId, true);
  assert.ok(state.correctIds.includes(qId));
  assert.ok(!state.mistakeIds.includes(qId));

  // Manual mistake removal works safely
  state = recordAnswerProgress(state, QUESTIONS[1].id, false);
  state = removeMistake(state, QUESTIONS[1].id);
  assert.ok(!state.mistakeIds.includes(QUESTIONS[1].id));

  // Mock score keeps highest
  state = recordSessionComplete(state, 'mock_exam', 8.5);
  state = recordSessionComplete(state, 'mock_exam', 7.25);
  assert.equal(state.bestMockScore, 8.5);
  assert.equal(state.completedSessions, 2);
});

test('filterPhrases finds phrases by English phrase, preposition, or Vietnamese meaning', () => {
  const madeMatches = filterPhrases(PHRASES, 3, 'all', 'made');
  assert.ok(madeMatches.some((p) => p.phrase === 'made of'));
  assert.ok(madeMatches.some((p) => p.phrase === 'made from'));

  const viMatches = filterPhrases(PHRASES, 'all', 'all', 'chẩn đoán');
  assert.equal(viMatches.length, 1);
  assert.equal(viMatches[0].phrase, 'diagnose sb with sth');
});

test('formatTimeClock formats countdown seconds reliably', () => {
  assert.equal(formatTimeClock(900), '15:00');
  assert.equal(formatTimeClock(65), '01:05');
  assert.equal(formatTimeClock(-3), '00:00');
});
