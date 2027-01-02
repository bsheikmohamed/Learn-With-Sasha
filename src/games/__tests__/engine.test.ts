import { describe, expect, it } from 'vitest';
import {
  comboMultiplier,
  DIFFICULTY_BASE_XP,
  fractionsEqual,
  gcd,
  isPrime,
  numbersNearlyEqual,
  parseMathNumber,
  potentialXpForDifficulty,
  reduceFraction,
  scoreForAnswer,
} from '../engine';
import { GAMES_REGISTRY, getDailyChallengeGame, getGameById } from '../registry';

describe('Games 2.0 shared engine', () => {
  it('computes combo multipliers at expected thresholds', () => {
    expect(comboMultiplier(0)).toBe(1);
    expect(comboMultiplier(2)).toBe(1);
    expect(comboMultiplier(3)).toBe(1.25);
    expect(comboMultiplier(5)).toBe(1.5);
    expect(comboMultiplier(10)).toBe(2);
  });

  it('scores answers with difficulty, combo, and hint penalties', () => {
    expect(scoreForAnswer(false, 4, 2, false)).toBe(0);
    const clean = scoreForAnswer(true, 4, 2, false);
    const hinted = scoreForAnswer(true, 4, 2, true);
    expect(clean).toBeGreaterThan(hinted);
    expect(hinted).toBe(clean - 25);
  });

  it('exposes difficulty XP progression', () => {
    expect(DIFFICULTY_BASE_XP).toEqual([50, 100, 150, 200]);
    expect(potentialXpForDifficulty(0)).toBe(50);
    expect(potentialXpForDifficulty(3)).toBe(200);
  });

  it('handles fraction reduction, equality, and numeric tolerances', () => {
    expect(gcd(12, 18)).toBe(6);
    expect(reduceFraction(6, 8)).toEqual([3, 4]);
    expect(fractionsEqual({ n: 2, d: 4 }, { n: 1, d: 2 })).toBe(true);
    expect(fractionsEqual({ n: 2, d: 3 }, { n: 3, d: 4 })).toBe(false);
    expect(numbersNearlyEqual(0.333, 1 / 3, 0.01)).toBe(true);
    expect(parseMathNumber(' 42.5 ')).toBe(42.5);
    expect(parseMathNumber('abc')).toBeNull();
    expect(isPrime(2)).toBe(true);
    expect(isPrime(15)).toBe(false);
    expect(isPrime(17)).toBe(true);
  });
});

describe('Games 2.0 registry', () => {
  it('registers at least 20 unique playable games with complete metadata', () => {
    expect(GAMES_REGISTRY.length).toBeGreaterThanOrEqual(21);
    const ids = new Set(GAMES_REGISTRY.map((g) => g.id));
    const titles = new Set(GAMES_REGISTRY.map((g) => g.title));
    expect(ids.size).toBe(GAMES_REGISTRY.length);
    expect(titles.size).toBe(GAMES_REGISTRY.length);

    for (const g of GAMES_REGISTRY) {
      expect(g.objective.length).toBeGreaterThan(10);
      expect(g.instructions.length).toBeGreaterThanOrEqual(3);
      expect(g.concepts.length).toBeGreaterThanOrEqual(2);
      expect(g.estimatedMinutes).toBeGreaterThan(0);
      expect(getGameById(g.id)).toBe(g);
    }
  });

  it('selects a deterministic daily challenge per date', () => {
    const a = getDailyChallengeGame('2026-12-29');
    const b = getDailyChallengeGame('2026-12-29');
    expect(a.id).toBe(b.id);
  });
});
