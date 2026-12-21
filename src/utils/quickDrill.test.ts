import test from 'node:test';
import assert from 'node:assert/strict';
import { PHRASES } from '../data/phrases';
import {
  buildQuickDrillDeck,
  createQuickDrillItem,
  validateQuickDrillCoverage,
} from './quickDrill';

test('all 87 phrases from Units 1-4 have valid unambiguous quick-drill blueprints', () => {
  const errors = validateQuickDrillCoverage();
  assert.deepEqual(errors, []);
});

test('pass away quick drill renders "pass ___" with "away" as the exact correct option', () => {
  const passAway = PHRASES.find((p) => p.id === 'u1-pass-away')!;
  const item = createQuickDrillItem(passAway, 42);
  assert.equal(item.stemBefore, 'pass');
  assert.equal(item.stemAfter, '');
  assert.equal(item.options[item.correctIndex], 'away');
  assert.equal(item.options.length, 4);
});

test('buildQuickDrillDeck filters by unit and deduplicates repeated phrases across units', () => {
  const allDeck = buildQuickDrillDeck([1, 2, 3, 4], 100, 123);
  const normalizedPhrases = allDeck.map((d) => d.fullPhrase.toLowerCase());
  assert.equal(new Set(normalizedPhrases).size, allDeck.length);
  assert.equal(allDeck.length, 84); // 87 minus 3 repeated entries (pass away, go up, go down)

  const unit3Deck = buildQuickDrillDeck([3], 10, 456);
  assert.equal(unit3Deck.length, 10);
  assert.ok(unit3Deck.every((d) => d.unit === 3));
});
