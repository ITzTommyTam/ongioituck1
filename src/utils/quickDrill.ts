import { PHRASES } from '../data/phrases';
import { PhraseEntry, UnitId } from '../types/exam';
import { shuffleWithSeed } from './quizEngine';

export interface QuickDrillItem {
  id: string;
  phraseId: string;
  unit: UnitId;
  category: PhraseEntry['category'];
  stemBefore: string;
  stemAfter: string;
  cue?: string;
  fullPhrase: string;
  meaning: string;
  example: string;
  exampleVi: string;
  note?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
}

interface DrillBlueprint {
  before: string;
  after: string;
  answer: string;
  distractors: [string, string, string];
  cue?: string;
}

const DRILL_BLUEPRINTS: Record<string, DrillBlueprint> = {
  // Unit 1
  'u1-translate-into': { before: 'translate', after: '', answer: 'into', distractors: ['to', 'for', 'onto'] },
  'u1-devote-to': { before: 'devote sth', after: 'sth/sb', answer: 'to', distractors: ['for', 'with', 'in'] },
  'u1-operate-on': { before: 'operate', after: 'sb/sth', answer: 'on', distractors: ['at', 'for', 'in'] },
  'u1-based-on': { before: 'be based', after: '', answer: 'on', distractors: ['in', 'at', 'by'] },
  'u1-impressed-by': { before: 'impressed', after: '', answer: 'by / with', distractors: ['of', 'for', 'about'] },
  'u1-married-to': { before: 'be/get married', after: 'sb', answer: 'to', distractors: ['with', 'for', 'by'] },
  'u1-apply-to': {
    before: 'apply',
    after: '',
    answer: 'to',
    distractors: ['on', 'with', 'in'],
    cue: 'áp dụng cho / nộp đơn vào tổ chức',
  },
  'u1-bond-over': { before: 'bond', after: 'sth', answer: 'over', distractors: ['with', 'about', 'for'] },
  'u1-drop-out': { before: 'drop', after: '', answer: 'out', distractors: ['off', 'away', 'down'] },
  'u1-access-to': { before: 'access', after: '', answer: 'to', distractors: ['for', 'with', 'into'], cue: 'danh từ' },
  'u1-accessible-to': { before: 'accessible', after: 'sb', answer: 'to', distractors: ['for', 'with', 'by'] },
  'u1-in-addition': { before: '', after: 'addition, S + V', answer: 'in', distractors: ['on', 'at', 'by'] },
  'u1-contribute-to': { before: 'contribute', after: 'sth', answer: 'to', distractors: ['for', 'in', 'with'] },
  'u1-diagnose-with': { before: 'diagnose sb', after: 'sth', answer: 'with', distractors: ['of', 'from', 'by'] },
  'u1-pass-away': { before: 'pass', after: '', answer: 'away', distractors: ['out', 'off', 'down'] },
  'u1-carry-out': { before: 'carry', after: '', answer: 'out', distractors: ['away', 'off', 'up'] },
  'u1-succeed-in': { before: 'succeed', after: '', answer: 'in', distractors: ['on', 'to', 'at'] },
  'u1-interact-with': { before: 'interact', after: '', answer: 'with', distractors: ['to', 'for', 'by'] },
  'u1-apart-from': { before: 'apart', after: '', answer: 'from', distractors: ['of', 'with', 'to'] },
  'u1-top-world': { before: 'be', after: 'top of the world', answer: 'on', distractors: ['in', 'at', 'over'] },
  'u1-cloud-nine': { before: 'be', after: 'cloud nine', answer: 'on', distractors: ['in', 'at', 'over'] },
  'u1-over-moon': { before: 'be', after: 'the moon', answer: 'over', distractors: ['on', 'in', 'under'] },
  'u1-dedicate-to': { before: 'dedicate', after: 'sth', answer: 'to', distractors: ['for', 'with', 'on'] },

  // Unit 2
  'u2-located-in-on': { before: 'be located', after: '', answer: 'in / on', distractors: ['to', 'with', 'from'] },
  'u2-crowded-with': { before: 'crowded', after: '', answer: 'with', distractors: ['of', 'by', 'from'] },
  'u2-believe-in': { before: 'believe', after: '', answer: 'in', distractors: ['on', 'at', 'for'] },
  'u2-belief-in': { before: 'belief', after: '', answer: 'in', distractors: ['on', 'of', 'about'] },
  'u2-impact-on': { before: 'have impact', after: '', answer: 'on', distractors: ['to', 'in', 'for'] },
  'u2-influence-on': { before: 'have influence', after: '', answer: 'on', distractors: ['to', 'in', 'with'] },
  'u2-effect-on': { before: 'have effect', after: '', answer: 'on', distractors: ['to', 'in', 'for'] },
  'u2-go-up': { before: 'go', after: '', answer: 'up', distractors: ['down', 'away', 'out'], cue: 'tăng lên' },
  'u2-go-down': { before: 'go', after: '', answer: 'down', distractors: ['up', 'away', 'off'], cue: 'giảm xuống' },
  'u2-as-a-result': { before: '', after: 'a result', answer: 'As', distractors: ['In', 'For', 'On'] },
  'u2-range-of': { before: 'a (wide) range', after: '', answer: 'of', distractors: ['from', 'in', 'for'] },
  'u2-for-example': { before: '', after: 'example', answer: 'For', distractors: ['In', 'At', 'By'] },
  'u2-in-advance': { before: '', after: 'advance', answer: 'in', distractors: ['on', 'at', 'by'] },
  'u2-for-instance': { before: '', after: 'instance', answer: 'For', distractors: ['In', 'On', 'By'] },
  'u2-in-addition-to': { before: 'in addition', after: '+ N / V-ing', answer: 'to', distractors: ['of', 'for', 'with'] },
  'u2-suitable-for': { before: 'suitable', after: '', answer: 'for', distractors: ['to', 'with', 'of'] },
  'u2-thanks-to': { before: 'thanks', after: '', answer: 'to', distractors: ['for', 'with', 'by'], cue: 'nhờ có' },
  'u2-keep-up-with': { before: 'keep', after: '', answer: 'up with', distractors: ['on with', 'out of', 'away from'] },
  'u2-in-conclusion': { before: '', after: 'conclusion', answer: 'In', distractors: ['On', 'At', 'By'] },
  'u2-in-brief': { before: '', after: 'brief', answer: 'In', distractors: ['On', 'At', 'For'] },
  'u2-to-sum-up': { before: 'To sum', after: '', answer: 'up', distractors: ['out', 'off', 'down'] },
  'u2-in-summary': { before: '', after: 'summary', answer: 'In', distractors: ['On', 'At', 'By'] },
  'u2-all-in-all': { before: 'All', after: 'all', answer: 'in', distractors: ['on', 'at', 'of'] },
  'u2-infer-from': { before: 'infer', after: '', answer: 'from', distractors: ['of', 'by', 'out'] },
  'u2-prepare-for': { before: 'prepare', after: '', answer: 'for', distractors: ['to', 'about', 'with'] },
  'u2-focus-on': { before: 'focus', after: '', answer: 'on', distractors: ['in', 'at', 'to'] },
  'u2-by-contrast': { before: '', after: 'contrast', answer: 'by', distractors: ['on', 'at', 'for'] },
  'u2-find-out': { before: 'find', after: '', answer: 'out', distractors: ['up', 'off', 'away'] },
  'u2-deal-with': { before: 'deal', after: '', answer: 'with', distractors: ['to', 'for', 'about'] },

  // Unit 3
  'u3-clean-up': { before: 'clean', after: '', answer: 'up', distractors: ['off', 'away', 'out'] },
  'u3-throw-away': { before: 'throw', after: '', answer: 'away', distractors: ['off', 'up', 'down'] },
  'u3-rush-out': { before: 'rush', after: '', answer: 'out', distractors: ['away', 'off', 'up'] },
  'u3-harmful-to': { before: 'harmful', after: '', answer: 'to', distractors: ['for', 'with', 'at'] },
  'u3-harmless-to': { before: 'harmless', after: '', answer: 'to', distractors: ['for', 'with', 'of'] },
  'u3-depend-on': { before: 'depend', after: '', answer: 'on', distractors: ['of', 'in', 'from'] },
  'u3-dependent-on': { before: 'dependent', after: '', answer: 'on', distractors: ['of', 'in', 'from'] },
  'u3-independent-of': { before: 'independent', after: '', answer: 'of', distractors: ['on', 'from', 'with'] },
  'u3-rinse-out': { before: 'rinse', after: '', answer: 'out', distractors: ['away', 'up', 'down'] },
  'u3-get-rid-of': { before: 'get rid', after: '', answer: 'of', distractors: ['off', 'from', 'away'] },
  'u3-made-of': {
    before: 'made',
    after: '',
    answer: 'of',
    distractors: ['from', 'by', 'with'],
    cue: 'giữ nguyên chất liệu ban đầu',
  },
  'u3-made-from': {
    before: 'made',
    after: '',
    answer: 'from',
    distractors: ['of', 'in', 'with'],
    cue: 'chất liệu đã biến đổi hoàn toàn',
  },
  'u3-instead-of': { before: 'instead', after: '', answer: 'of', distractors: ['to', 'from', 'for'] },
  'u3-sort-into': { before: 'sort sth', after: 'sth', answer: 'into', distractors: ['in', 'to', 'with'] },
  'u3-print-out': { before: 'print', after: '', answer: 'out', distractors: ['off', 'away', 'up'] },
  'u3-pick-up': { before: 'pick sth/sb', after: '', answer: 'up', distractors: ['out', 'off', 'away'] },
  'u3-make-use-of': { before: 'make use', after: '', answer: 'of', distractors: ['for', 'with', 'from'] },
  'u3-put-into-practice': { before: 'put sth', after: 'practice', answer: 'into', distractors: ['in', 'on', 'to'] },
  'u3-in-the-term': { before: '', after: 'the long/short/medium term', answer: 'in', distractors: ['on', 'at', 'for'] },
  'u3-in-the-long-run': { before: '', after: 'the long run', answer: 'in', distractors: ['on', 'at', 'for'] },

  // Unit 4
  'u4-pass-away': { before: 'pass', after: '', answer: 'away', distractors: ['out', 'off', 'down'] },
  'u4-go-for-a-ride': { before: 'go', after: 'a ride', answer: 'for', distractors: ['on', 'to', 'in'] },
  'u4-go-up': { before: 'go', after: '', answer: 'up', distractors: ['down', 'away', 'out'], cue: 'tăng lên' },
  'u4-go-down': { before: 'go', after: '', answer: 'down', distractors: ['up', 'away', 'off'], cue: 'giảm xuống' },
  'u4-result-in': {
    before: 'result',
    after: '',
    answer: 'in',
    distractors: ['from', 'to', 'of'],
    cue: 'dẫn đến, gây ra (+ kết quả)',
  },
  'u4-result-from': {
    before: 'result',
    after: '',
    answer: 'from',
    distractors: ['in', 'to', 'by'],
    cue: 'bắt nguồn từ (+ nguyên nhân)',
  },
  'u4-shortage-of': { before: 'shortage', after: '', answer: 'of', distractors: ['in', 'for', 'from'] },
  'u4-lack-of': { before: 'a lack', after: '', answer: 'of', distractors: ['in', 'for', 'from'], cue: 'danh từ' },
  'u4-date-back-to': { before: 'date back', after: '', answer: 'to', distractors: ['from', 'since', 'in'] },
  'u4-date-to': {
    before: 'date',
    after: '',
    answer: 'to',
    distractors: ['since', 'by', 'at'],
    cue: 'có niên đại từ (gọn của date back to)',
  },
  'u4-date-from': {
    before: 'date',
    after: '',
    answer: 'from',
    distractors: ['since', 'by', 'of'],
    cue: 'có từ thời kỳ (không có "back")',
  },
  'u4-concern-about': { before: 'concern', after: '', answer: 'about', distractors: ['of', 'at', 'in'] },
  'u4-expose-to': { before: 'expose', after: '', answer: 'to', distractors: ['with', 'for', 'under'] },
  'u4-compare-to': { before: 'compare', after: '', answer: 'to', distractors: ['for', 'from', 'at'] },
  'u4-in-comparison-with': { before: 'in comparison', after: '', answer: 'with', distractors: ['for', 'from', 'about'] },
};

export function createQuickDrillItem(phrase: PhraseEntry, seedOffset = 1): QuickDrillItem {
  const bp = DRILL_BLUEPRINTS[phrase.id];
  if (!bp) {
    throw new Error(`Missing quick drill blueprint for phrase: ${phrase.id}`);
  }

  const rawOptions = [bp.answer, ...bp.distractors];
  const shuffled = shuffleWithSeed(rawOptions, seedOffset * 97 + phrase.id.length * 31) as [
    string,
    string,
    string,
    string,
  ];
  const correctIndex = shuffled.indexOf(bp.answer) as 0 | 1 | 2 | 3;

  return {
    id: `qd-${phrase.id}`,
    phraseId: phrase.id,
    unit: phrase.unit,
    category: phrase.category,
    stemBefore: bp.before,
    stemAfter: bp.after,
    cue: bp.cue,
    fullPhrase: phrase.phrase,
    meaning: phrase.meaning,
    example: phrase.example,
    exampleVi: phrase.exampleVi,
    note: phrase.note,
    options: shuffled,
    correctIndex,
  };
}

export function buildQuickDrillDeck(
  units: UnitId[],
  count: number,
  seed: number = Date.now(),
  onlyPhraseIds?: string[]
): QuickDrillItem[] {
  const unitSet = new Set<UnitId>(units);
  const idSet = onlyPhraseIds ? new Set(onlyPhraseIds) : null;

  // Deduplicate repeated phrases (e.g. pass away, go up, go down) when selecting multiple units
  const seenNormalized = new Set<string>();
  const pool = PHRASES.filter((p) => {
    if (idSet && !idSet.has(p.id)) return false;
    if (!idSet && unitSet.size > 0 && !unitSet.has(p.unit)) return false;
    const key = p.phrase.trim().toLowerCase();
    if (seenNormalized.has(key)) return false;
    seenNormalized.add(key);
    return true;
  });

  const ordered = shuffleWithSeed(pool, seed);
  const sliced = ordered.slice(0, Math.min(count, ordered.length));
  return sliced.map((p, idx) => createQuickDrillItem(p, seed + idx + 1));
}

export function validateQuickDrillCoverage(): string[] {
  const errors: string[] = [];
  for (const phrase of PHRASES) {
    const bp = DRILL_BLUEPRINTS[phrase.id];
    if (!bp) {
      errors.push(`Missing blueprint for ${phrase.id}`);
      continue;
    }
    const item = createQuickDrillItem(phrase, 17);
    if (item.options.length !== 4) {
      errors.push(`Blueprint ${phrase.id} does not have 4 options`);
    }
    if (new Set(item.options.map((o) => o.toLowerCase())).size !== 4) {
      errors.push(`Blueprint ${phrase.id} has duplicate options`);
    }
    if (item.correctIndex < 0 || item.correctIndex > 3) {
      errors.push(`Blueprint ${phrase.id} has invalid correctIndex`);
    }
  }
  return errors;
}
