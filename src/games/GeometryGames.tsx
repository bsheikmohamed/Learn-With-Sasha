import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from './types';
import { randInt, scoreForAnswer } from './engine';
import { AnswerFeedback, Hint, QuestionIn } from './feedback';

const ROUNDS = 5;

function useElapsedSeconds(paused?: boolean): () => number {
  const startRef = useRef(Date.now());
  const pausedAtRef = useRef<number | null>(null);
  const pausedTotalRef = useRef(0);

  useEffect(() => {
    if (paused) {
      if (pausedAtRef.current === null) pausedAtRef.current = Date.now();
    } else if (pausedAtRef.current !== null) {
      pausedTotalRef.current += Date.now() - pausedAtRef.current;
      pausedAtRef.current = null;
    }
  }, [paused]);

  return () => {
    const extraPause =
      pausedAtRef.current !== null ? Date.now() - pausedAtRef.current : 0;
    return Math.max(
      1,
      Math.round(
        (Date.now() - startRef.current - pausedTotalRef.current - extraPause) / 1000,
      ),
    );
  };
}

// ---------------------------------------------------------------------------
// 11. GeometryPegboard — Plot polygon vertices on a 5x5 pegboard to hit target area
// ---------------------------------------------------------------------------

interface PegPoint {
  x: number;
  y: number;
}

function polygonArea(pts: PegPoint[]): number {
  if (pts.length < 3) return 0;
  let sum = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    sum += a.x * b.y - b.x * a.y;
  }
  return Math.abs(sum) / 2;
}

interface PegRound {
  shapeName: 'Triangle' | 'Rectangle';
  verticesNeeded: 3 | 4;
  targetArea: number;
  hintText: string;
}

const PEG_CHALLENGES: PegRound[] = [
  {
    shapeName: 'Triangle',
    verticesNeeded: 3,
    targetArea: 4,
    hintText: 'Base 4 × Height 2 ÷ 2 = 4',
  },
  {
    shapeName: 'Triangle',
    verticesNeeded: 3,
    targetArea: 6,
    hintText: 'Base 4 × Height 3 ÷ 2 = 6',
  },
  {
    shapeName: 'Rectangle',
    verticesNeeded: 4,
    targetArea: 6,
    hintText: 'Width 3 × Height 2 = 6',
  },
  {
    shapeName: 'Rectangle',
    verticesNeeded: 4,
    targetArea: 9,
    hintText: '3 × 3 square = 9',
  },
  {
    shapeName: 'Triangle',
    verticesNeeded: 3,
    targetArea: 3,
    hintText: 'Base 3 × Height 2 ÷ 2 = 3',
  },
  {
    shapeName: 'Rectangle',
    verticesNeeded: 4,
    targetArea: 8,
    hintText: 'Width 4 × Height 2 = 8',
  },
];

export const GeometryPegboard: React.FC<GameProps> = ({
  skill = 1,
  difficulty,
  paused,
  onProgress,
  onComplete,
}) => {
  const level = difficulty ?? skill;
  const getElapsed = useElapsedSeconds(paused);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pointsScore, setPointsScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [points, setPoints] = useState<PegPoint[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(
    () => PEG_CHALLENGES[(round + level) % PEG_CHALLENGES.length],
    [round, level],
  );

  useEffect(() => {
    setPoints([]);
  }, [puzzle]);

  useEffect(() => {
    onProgress?.({
      score,
      total: ROUNDS,
      pointsScore,
      combo,
      maxCombo,
      hintsUsed,
      round: round + 1,
    });
  }, [score, pointsScore, combo, maxCombo, hintsUsed, round, onProgress]);

  const togglePeg = (x: number, y: number) => {
    if (paused || feedback) return;
    setPoints((prev) => {
      const exists = prev.findIndex((p) => p.x === x && p.y === y);
      if (exists >= 0) return prev.filter((_, i) => i !== exists);
      if (prev.length >= puzzle.verticesNeeded) return [...prev.slice(1), { x, y }];
      return [...prev, { x, y }];
    });
  };

  const currentArea = polygonArea(points);

  const checkShape = () => {
    if (paused || feedback || points.length !== puzzle.verticesNeeded) return;
    const ok = Math.abs(currentArea - puzzle.targetArea) < 0.01;
    const nextScore = ok ? score + 1 : score;
    const nextCombo = ok ? combo + 1 : 0;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const pts = ok ? scoreForAnswer(true, nextCombo, level, hintShown) : 0;
    const nextPoints = pointsScore + pts;

    setScore(nextScore);
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    setPointsScore(nextPoints);
    setFeedback({
      ok,
      text: ok
        ? `Built! Area = ${currentArea} sq units.`
        : `Your polygon area is ${currentArea}, target was ${puzzle.targetArea}.`,
    });

    window.setTimeout(() => {
      setFeedback(null);
      setHintShown(false);
      if (round + 1 >= ROUNDS) {
        onComplete(nextScore, ROUNDS, {
          pointsScore: nextPoints,
          maxCombo: nextMaxCombo,
          hintsUsed,
          durationSec: getElapsed(),
          accuracy: Math.round((nextScore / ROUNDS) * 100),
        });
      } else {
        setRound((r) => r + 1);
      }
    }, 900);
  };

  const toSvg = (v: number) => 30 + v * 45;

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Blueprint {round + 1} of {ROUNDS}
        </span>
        <span>
          Area: <strong className="text-stone-900">{currentArea}</strong> sq units
        </span>
      </div>

      <div className="rounded-xl bg-orange-50 border border-orange-200 px-4 py-2.5 text-center">
        <span className="text-sm font-bold text-stone-900">
          Build a {puzzle.shapeName} ({puzzle.verticesNeeded} pegs) with Area ={' '}
          {puzzle.targetArea}
        </span>
      </div>

      <div className="flex justify-center">
        <svg
          viewBox="0 0 240 240"
          className="w-60 h-60 rounded-2xl border border-stone-200 bg-stone-50"
        >
          {points.length >= 2 && (
            <polygon
              points={points.map((p) => `${toSvg(p.x)},${toSvg(p.y)}`).join(' ')}
              fill="rgba(249, 115, 22, 0.22)"
              stroke="#ea580c"
              strokeWidth="2.5"
            />
          )}
          {Array.from({ length: 5 }, (_, y) =>
            Array.from({ length: 5 }, (_, x) => {
              const active = points.some((p) => p.x === x && p.y === y);
              return (
                <g key={`${x}-${y}`}>
                  <circle
                    cx={toSvg(x)}
                    cy={toSvg(y)}
                    r={active ? 9 : 6}
                    fill={active ? '#f97316' : '#a8a29e'}
                    stroke={active ? '#ffffff' : 'transparent'}
                    strokeWidth="2"
                    className="cursor-pointer"
                    onClick={() => togglePeg(x, y)}
                    role="button"
                    aria-label={`Peg (${x}, ${y})`}
                  />
                </g>
              );
            }),
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (!hintShown && !feedback) {
              setHintShown(true);
              setHintsUsed((h) => h + 1);
            }
          }}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'Hint Shown' : 'Hint (-20% pts)'}
        </button>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPoints([])}
            disabled={paused || Boolean(feedback) || points.length === 0}
            className="px-3 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            onClick={checkShape}
            disabled={
              points.length !== puzzle.verticesNeeded || paused || Boolean(feedback)
            }
            className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
          >
            Check Area
          </button>
        </div>
      </div>

      {hintShown && !feedback && <Hint>{puzzle.hintText}</Hint>}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 12. AngleProtractor — Rotate ray to construct target angle
// ---------------------------------------------------------------------------

interface AngleRound {
  targetDeg: number;
  prompt: string;
}

function makeAngleRound(skill: number): AngleRound {
  const step = skill === 0 ? 15 : 5;
  const targetDeg = randInt(2, Math.floor(165 / step)) * step;
  const complementary = skill >= 2 && randInt(0, 1) === 1 && targetDeg < 90;
  return {
    targetDeg,
    prompt: complementary
      ? `Construct the complement of ${90 - targetDeg}°`
      : `Construct a ${targetDeg}° angle`,
  };
}

export const AngleProtractor: React.FC<GameProps> = ({
  skill = 1,
  difficulty,
  paused,
  onProgress,
  onComplete,
}) => {
  const level = difficulty ?? skill;
  const getElapsed = useElapsedSeconds(paused);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pointsScore, setPointsScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [angle, setAngle] = useState(45);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeAngleRound(level), [level, round]);

  useEffect(() => {
    setAngle(45);
  }, [puzzle]);

  useEffect(() => {
    onProgress?.({
      score,
      total: ROUNDS,
      pointsScore,
      combo,
      maxCombo,
      hintsUsed,
      round: round + 1,
    });
  }, [score, pointsScore, combo, maxCombo, hintsUsed, round, onProgress]);

  const rad = (angle * Math.PI) / 180;
  const cx = 140;
  const cy = 135;
  const r = 95;
  const endX = cx + r * Math.cos(rad);
  const endY = cy - r * Math.sin(rad);

  const checkAngle = () => {
    if (paused || feedback) return;
    const tolerance = level === 0 ? 5 : 3;
    const ok = Math.abs(angle - puzzle.targetDeg) <= tolerance;
    const nextScore = ok ? score + 1 : score;
    const nextCombo = ok ? combo + 1 : 0;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const pts = ok ? scoreForAnswer(true, nextCombo, level, hintShown) : 0;
    const nextPoints = pointsScore + pts;

    setScore(nextScore);
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    setPointsScore(nextPoints);
    setFeedback({
      ok,
      text: ok
        ? `Accurate! ${angle}° (target ${puzzle.targetDeg}°)`
        : `You set ${angle}°, target was ${puzzle.targetDeg}°.`,
    });

    window.setTimeout(() => {
      setFeedback(null);
      setHintShown(false);
      if (round + 1 >= ROUNDS) {
        onComplete(nextScore, ROUNDS, {
          pointsScore: nextPoints,
          maxCombo: nextMaxCombo,
          hintsUsed,
          durationSec: getElapsed(),
          accuracy: Math.round((nextScore / ROUNDS) * 100),
        });
      } else {
        setRound((r) => r + 1);
      }
    }, 900);
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Angle {round + 1} of {ROUNDS}
        </span>
        <span>
          Current: <strong className="text-orange-600">{angle}°</strong>
        </span>
      </div>

      <div className="rounded-xl bg-orange-50 border border-orange-200 px-4 py-2 text-center font-bold text-stone-900">
        {puzzle.prompt}
      </div>

      <div className="flex flex-col items-center">
        <svg viewBox="0 0 280 160" className="w-full max-w-[300px] h-40">
          <path
            d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
            fill="#fafaf9"
            stroke="#d6d3d1"
            strokeWidth="2"
          />
          <line x1={cx} y1={cy} x2={cx + r} y2={cy} stroke="#1c1917" strokeWidth="3" />
          <line x1={cx} y1={cy} x2={endX} y2={endY} stroke="#f97316" strokeWidth="3" />
          <circle cx={cx} cy={cy} r="5" fill="#1c1917" />
          <circle cx={endX} cy={endY} r="7" fill="#ea580c" />
        </svg>

        <input
          type="range"
          min={5}
          max={175}
          step={level === 0 ? 5 : 1}
          value={angle}
          onChange={(e) => setAngle(Number(e.target.value))}
          disabled={paused || Boolean(feedback)}
          aria-label="Angle degrees"
          className="w-full max-w-xs accent-orange-500 cursor-pointer"
        />

        <div className="flex gap-1.5 mt-2">
          {[-15, -5, -1, 1, 5, 15].map((d) => (
            <button
              key={d}
              type="button"
              disabled={paused || Boolean(feedback)}
              onClick={() => setAngle((a) => Math.max(5, Math.min(175, a + d)))}
              className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white text-xs font-semibold hover:bg-orange-50 cursor-pointer"
            >
              {d > 0 ? `+${d}°` : `${d}°`}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (!hintShown && !feedback) {
              setHintShown(true);
              setHintsUsed((h) => h + 1);
            }
          }}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'Hint Shown' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={checkAngle}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer"
        >
          Lock Angle
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          Target angle is{' '}
          {puzzle.targetDeg < 90
            ? 'acute (< 90°)'
            : puzzle.targetDeg === 90
              ? 'a right angle (90°)'
              : 'obtuse (> 90°)'}{' '}
          — between {Math.max(0, puzzle.targetDeg - 10)}° and{' '}
          {Math.min(180, puzzle.targetDeg + 10)}°.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 13. SymmetryMirror — Reflect a pattern across the vertical mirror line
// ---------------------------------------------------------------------------

function makeMirrorPattern(skill: number): boolean[][] {
  const rows = 4;
  const halfCols = 3;
  const countTarget = skill === 0 ? 4 : 5;
  const grid = Array.from({ length: rows }, () => Array(halfCols).fill(false));
  let placed = 0;
  while (placed < countTarget) {
    const r = randInt(0, rows - 1);
    const c = randInt(0, halfCols - 1);
    if (!grid[r][c]) {
      grid[r][c] = true;
      placed++;
    }
  }
  return grid;
}

export const SymmetryMirror: React.FC<GameProps> = ({
  skill = 1,
  difficulty,
  paused,
  onProgress,
  onComplete,
}) => {
  const level = difficulty ?? skill;
  const getElapsed = useElapsedSeconds(paused);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pointsScore, setPointsScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const leftPattern = useMemo(() => makeMirrorPattern(level), [level, round]);
  const [rightGrid, setRightGrid] = useState<boolean[][]>(() =>
    Array.from({ length: 4 }, () => Array(3).fill(false)),
  );

  useEffect(() => {
    setRightGrid(Array.from({ length: 4 }, () => Array(3).fill(false)));
  }, [leftPattern]);

  useEffect(() => {
    onProgress?.({
      score,
      total: ROUNDS,
      pointsScore,
      combo,
      maxCombo,
      hintsUsed,
      round: round + 1,
    });
  }, [score, pointsScore, combo, maxCombo, hintsUsed, round, onProgress]);

  const toggleRight = (r: number, c: number) => {
    if (paused || feedback) return;
    setRightGrid((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)),
    );
  };

  const checkReflection = () => {
    if (paused || feedback) return;
    let ok = true;
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        // Mirror of left[r][c] is right[r][2 - c]
        if (leftPattern[r][c] !== rightGrid[r][2 - c]) {
          ok = false;
        }
      }
    }
    const nextScore = ok ? score + 1 : score;
    const nextCombo = ok ? combo + 1 : 0;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const pts = ok ? scoreForAnswer(true, nextCombo, level, hintShown) : 0;
    const nextPoints = pointsScore + pts;

    setScore(nextScore);
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    setPointsScore(nextPoints);
    setFeedback({
      ok,
      text: ok
        ? 'Perfect mirror symmetry!'
        : 'Some reflected cells did not match the mirror axis.',
    });

    window.setTimeout(() => {
      setFeedback(null);
      setHintShown(false);
      if (round + 1 >= ROUNDS) {
        onComplete(nextScore, ROUNDS, {
          pointsScore: nextPoints,
          maxCombo: nextMaxCombo,
          hintsUsed,
          durationSec: getElapsed(),
          accuracy: Math.round((nextScore / ROUNDS) * 100),
        });
      } else {
        setRound((r) => r + 1);
      }
    }, 900);
  };

  const revealFirstRowHint = () => {
    if (hintShown || feedback) return;
    setHintShown(true);
    setHintsUsed((h) => h + 1);
    setRightGrid((prev) =>
      prev.map((row, ri) =>
        ri === 0 ? [leftPattern[0][2], leftPattern[0][1], leftPattern[0][0]] : row,
      ),
    );
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Mirror {round + 1} of {ROUNDS}
        </span>
        <span>Reflect the left pattern onto the right side</span>
      </div>

      <div className="flex items-center justify-center gap-3 py-2">
        {/* Left template */}
        <div className="grid grid-cols-3 gap-1.5">
          {leftPattern.map((row, r) =>
            row.map((on, c) => (
              <div
                key={`L-${r}-${c}`}
                className={`w-10 h-10 rounded-lg border ${
                  on ? 'bg-stone-800 border-stone-900' : 'bg-stone-100 border-stone-200'
                }`}
              />
            )),
          )}
        </div>

        {/* Mirror axis */}
        <div className="w-1 h-44 bg-orange-500 rounded-full" aria-hidden="true" />

        {/* Right interactive grid */}
        <div className="grid grid-cols-3 gap-1.5">
          {rightGrid.map((row, r) =>
            row.map((on, c) => (
              <button
                key={`R-${r}-${c}`}
                type="button"
                onClick={() => toggleRight(r, c)}
                disabled={paused || Boolean(feedback)}
                aria-label={`Mirror cell row ${r + 1} col ${c + 1}`}
                aria-pressed={on}
                className={`w-10 h-10 rounded-lg border cursor-pointer transition-colors ${
                  on
                    ? 'bg-orange-500 border-orange-600'
                    : 'bg-white border-stone-200 hover:border-orange-300'
                }`}
              />
            )),
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={revealFirstRowHint}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'Top Row Reflected' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={checkReflection}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer"
        >
          Check Symmetry
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>Cells closest to the orange mirror line stay closest on the right!</Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};
