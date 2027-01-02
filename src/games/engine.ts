/**
 * Mathematics Games 2.0 — Shared Scoring, Combo, Hint & Deterministic Validation Engine
 */

export const DIFFICULTY_NAMES = [
  'Beginner',
  'Intermediate',
  'Advanced',
  'Expert',
] as const;

export const DIFFICULTY_BASE_XP = [50, 100, 150, 200] as const;

export const SCORING_CONFIG = {
  baseCorrectPoints: 100,
  hintPenaltyPoints: 25,
  perfectBonusPoints: 150,
} as const;

/** Combo multiplier: 3+ => 1.25x, 5+ => 1.5x, 10+ => 2x. */
export function comboMultiplier(combo: number): number {
  if (combo >= 10) return 2;
  if (combo >= 5) return 1.5;
  if (combo >= 3) return 1.25;
  return 1;
}

/** Points earned for a single answer with combo & optional hint penalty. */
export function scoreForAnswer(
  correct: boolean,
  nextCombo: number,
  usedHintOrDifficulty: boolean | number = false,
  usedHintArg?: boolean,
): number {
  if (!correct) return 0;
  const usedHint =
    typeof usedHintOrDifficulty === 'boolean'
      ? usedHintOrDifficulty
      : Boolean(usedHintArg);
  const diffScale =
    typeof usedHintOrDifficulty === 'number'
      ? 1 + Math.max(0, usedHintOrDifficulty) * 0.1
      : 1;
  const raw = Math.round(
    SCORING_CONFIG.baseCorrectPoints * comboMultiplier(nextCombo) * diffScale,
  );
  return Math.max(10, raw - (usedHint ? SCORING_CONFIG.hintPenaltyPoints : 0));
}

/** Estimated potential XP preview for a difficulty tier (0..3). */
export function potentialXpForDifficulty(difficulty: number): number {
  const idx = Math.max(0, Math.min(3, Math.round(difficulty)));
  return DIFFICULTY_BASE_XP[idx];
}

/** Exact rational fraction comparison (avoids floating-point drift). */
export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function reduceFraction(n: number, d: number): [number, number] {
  if (d === 0) throw new Error('Denominator cannot be zero');
  const sign = d < 0 ? -1 : 1;
  const g = gcd(n, d);
  return [(sign * n) / g, Math.abs(d) / g];
}

export function fractionsEqual(
  a: { n: number; d: number },
  b: { n: number; d: number },
): boolean {
  if (a.d === 0 || b.d === 0) return false;
  return a.n * b.d === b.n * a.d;
}

/** Numeric comparison with controlled tolerance for decimals/angles. */
export function numbersNearlyEqual(a: number, b: number, tolerance = 0.01): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tolerance;
}

/** Parse user string into number or fraction ("3/4" -> 0.75). */
export function parseMathNumber(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '');
  if (!s) return null;
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const n = Number(parts[0]);
    const d = Number(parts[1]);
    if (!Number.isFinite(n) || !Number.isFinite(d) || d === 0) return null;
    return n / d;
  }
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export function isPrime(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  for (let i = 2; i * i <= n; i++) {
    if (n % i === 0) return false;
  }
  return true;
}

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
