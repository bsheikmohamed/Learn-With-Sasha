import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from './types';
import { pickRandom, randInt, scoreForAnswer, shuffleArray } from './engine';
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
// 1. TargetSumGrid — Select 2 or 3 tiles on a number grid that sum to target
// ---------------------------------------------------------------------------

interface TargetSumRound {
  target: number;
  pickCount: number;
  tiles: number[];
  solutionIndices: number[];
}

function makeTargetSumRound(skill: number): TargetSumRound {
  const gridSize = skill >= 2 ? 12 : 9;
  const pickCount = skill >= 2 ? 3 : 2;
  const maxVal = skill === 0 ? 12 : skill === 1 ? 20 : skill === 2 ? 25 : 35;

  const chosen = new Set<number>();
  while (chosen.size < pickCount) {
    chosen.add(randInt(2, maxVal));
  }
  const solutionVals = Array.from(chosen);
  const target = solutionVals.reduce((a, b) => a + b, 0);

  const tiles = [...solutionVals];
  while (tiles.length < gridSize) {
    const candidate = randInt(1, maxVal + 4);
    // Avoid accidental duplicate solution values if easy, keep variety
    if (tiles.filter((x) => x === candidate).length < 2) {
      tiles.push(candidate);
    }
  }
  const shuffled = shuffleArray(tiles);
  const used = new Set<number>();
  const solutionIndices: number[] = [];
  for (const val of solutionVals) {
    const idx = shuffled.findIndex((t, i) => t === val && !used.has(i));
    used.add(idx);
    solutionIndices.push(idx);
  }
  return { target, pickCount, tiles: shuffled, solutionIndices };
}

export const TargetSumGrid: React.FC<GameProps> = ({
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
  const [selected, setSelected] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeTargetSumRound(level), [level, round]);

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

  const currentSum = selected.reduce((sum, idx) => sum + puzzle.tiles[idx], 0);

  const toggleTile = (idx: number) => {
    if (paused || feedback) return;
    setSelected((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= puzzle.pickCount) return [...prev.slice(1), idx];
      return [...prev, idx];
    });
  };

  const handleSubmit = () => {
    if (paused || feedback || selected.length !== puzzle.pickCount) return;
    const ok = currentSum === puzzle.target;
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
        ? `Exact match! ${selected.map((i) => puzzle.tiles[i]).join(' + ')} = ${puzzle.target}`
        : `Your tiles sum to ${currentSum}, target was ${puzzle.target}.`,
    });

    window.setTimeout(() => {
      setFeedback(null);
      setSelected([]);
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

  const revealHint = () => {
    if (hintShown || feedback) return;
    setHintShown(true);
    setHintsUsed((h) => h + 1);
    const firstHintIdx = puzzle.solutionIndices[0];
    if (!selected.includes(firstHintIdx)) {
      setSelected((prev) => [firstHintIdx, ...prev].slice(0, puzzle.pickCount));
    }
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
        <span>
          Round {round + 1} of {ROUNDS}
        </span>
        <span>
          Pick {puzzle.pickCount} tiles · Current sum:{' '}
          <strong className="text-stone-900">{currentSum}</strong>
        </span>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50/70 border border-orange-200/70 p-4 text-center">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-700">
          Target Sum
        </div>
        <div className="text-4xl font-black text-stone-900 mt-1">{puzzle.target}</div>
        <div className="text-xs text-stone-600 mt-1">
          Select {puzzle.pickCount} numbers that add up to {puzzle.target}
        </div>
      </div>

      <div
        className={`grid gap-2.5 ${puzzle.tiles.length > 9 ? 'grid-cols-4' : 'grid-cols-3'}`}
        role="group"
        aria-label="Target sum number grid"
      >
        {puzzle.tiles.map((val, idx) => {
          const isPicked = selected.includes(idx);
          const isHinted = hintShown && idx === puzzle.solutionIndices[0];
          return (
            <button
              key={idx}
              type="button"
              disabled={paused || Boolean(feedback)}
              onClick={() => toggleTile(idx)}
              aria-pressed={isPicked}
              className={`h-14 rounded-xl border-2 font-bold text-lg transition-all cursor-pointer ${
                isPicked
                  ? 'border-orange-500 bg-orange-500 text-white shadow-sm scale-[1.02]'
                  : isHinted
                    ? 'border-amber-400 bg-amber-50 text-amber-900'
                    : 'border-stone-200 bg-white text-stone-800 hover:border-orange-300 hover:bg-orange-50/40'
              }`}
            >
              {val}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={revealHint}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'Hint Active' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          disabled={selected.length !== puzzle.pickCount || Boolean(feedback) || paused}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Check Sum ({selected.length}/{puzzle.pickCount})
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          One tile in a valid combination is {puzzle.tiles[puzzle.solutionIndices[0]]}.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 2. OperatorBuilder — Insert +, -, ×, ÷ operators to reach the target value
// ---------------------------------------------------------------------------

type Op = '+' | '-' | '×' | '÷';
const OPS: Op[] = ['+', '-', '×', '÷'];

function evalExpression(nums: number[], ops: Op[]): number | null {
  // Respect standard order of operations: × and ÷ first, then + and -
  const values: number[] = [nums[0]];
  const addOps: ('+' | '-')[] = [];

  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    const next = nums[i + 1];
    if (op === '×') {
      values[values.length - 1] *= next;
    } else if (op === '÷') {
      if (next === 0 || values[values.length - 1] % next !== 0) return null;
      values[values.length - 1] /= next;
    } else {
      addOps.push(op);
      values.push(next);
    }
  }
  let res = values[0];
  for (let i = 0; i < addOps.length; i++) {
    res = addOps[i] === '+' ? res + values[i + 1] : res - values[i + 1];
  }
  return res;
}

interface OpRound {
  nums: number[];
  solutionOps: Op[];
  target: number;
}

function makeOperatorRound(skill: number): OpRound {
  const count = skill >= 2 ? 4 : 3;
  for (let attempt = 0; attempt < 80; attempt++) {
    const nums = Array.from({ length: count }, () => randInt(2, skill === 0 ? 9 : 12));
    const allowedOps: Op[] = skill === 0 ? ['+', '-', '×'] : OPS;
    const solutionOps = Array.from({ length: count - 1 }, () => pickRandom(allowedOps));
    const target = evalExpression(nums, solutionOps);
    if (target !== null && target >= 0 && target <= 150) {
      return { nums, solutionOps, target };
    }
  }
  return { nums: [6, 3, 2], solutionOps: ['+', '×'], target: 12 };
}

export const OperatorBuilder: React.FC<GameProps> = ({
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

  const puzzle = useMemo(() => makeOperatorRound(level), [level, round]);
  const [chosenOps, setChosenOps] = useState<Op[]>(() =>
    puzzle.solutionOps.map(() => '+'),
  );

  useEffect(() => {
    setChosenOps(puzzle.solutionOps.map(() => '+'));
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

  const currentVal = evalExpression(puzzle.nums, chosenOps);

  const cycleOp = (slot: number, op: Op) => {
    if (paused || feedback) return;
    setChosenOps((prev) => prev.map((o, i) => (i === slot ? op : o)));
  };

  const handleCheck = () => {
    if (paused || feedback) return;
    const ok = currentVal === puzzle.target;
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
        ? `Great! ${puzzle.nums.map((n, i) => (i < chosenOps.length ? `${n} ${chosenOps[i]}` : `${n}`)).join(' ')} = ${puzzle.target}`
        : `That evaluates to ${currentVal ?? 'non-integer'}, target was ${puzzle.target}.`,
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
    }, 950);
  };

  const revealHint = () => {
    if (hintShown || feedback) return;
    setHintShown(true);
    setHintsUsed((h) => h + 1);
    setChosenOps((prev) => [puzzle.solutionOps[0], ...prev.slice(1)]);
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Round {round + 1} of {ROUNDS}
        </span>
        <span>Remember: × and ÷ happen before + and −</span>
      </div>

      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 flex flex-wrap items-center justify-center gap-2">
        {puzzle.nums.map((n, i) => (
          <React.Fragment key={i}>
            <span className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-white border border-stone-200 text-xl font-black text-stone-900 shadow-xs">
              {n}
            </span>
            {i < chosenOps.length && (
              <div className="flex flex-col items-center gap-1">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-orange-500 text-white font-bold text-lg">
                  {chosenOps[i]}
                </span>
                <div className="flex gap-0.5">
                  {OPS.map((op) => (
                    <button
                      key={op}
                      type="button"
                      onClick={() => cycleOp(i, op)}
                      disabled={paused || Boolean(feedback)}
                      aria-label={`Slot ${i + 1} operator ${op}`}
                      className={`w-6 h-6 rounded text-xs font-bold cursor-pointer ${
                        chosenOps[i] === op
                          ? 'bg-stone-900 text-white'
                          : 'bg-stone-200 text-stone-700 hover:bg-orange-100'
                      }`}
                    >
                      {op}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
        <span className="text-xl font-bold text-stone-400 mx-1">=</span>
        <span className="inline-flex items-center justify-center min-w-[3.5rem] px-3 h-12 rounded-xl bg-orange-500 text-white text-2xl font-black">
          {puzzle.target}
        </span>
      </div>

      <div className="text-center text-xs text-stone-600">
        Current expression value:{' '}
        <strong className="text-stone-900">
          {currentVal === null ? 'Not a whole number' : currentVal}
        </strong>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={revealHint}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'First Slot Locked' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={handleCheck}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Test Equation
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>First operator is “{puzzle.solutionOps[0]}”.</Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 3. MultiplicationMatrix — Select cell (row × col) matching target product
// ---------------------------------------------------------------------------

interface MatrixRound {
  rows: number[];
  cols: number[];
  targetRow: number;
  targetCol: number;
  product: number;
}

function makeMatrixRound(skill: number): MatrixRound {
  const minF = skill === 0 ? 2 : 3;
  const maxF = skill === 0 ? 6 : skill === 1 ? 9 : 12;
  const pickUnique = (count: number) => {
    const s = new Set<number>();
    while (s.size < count) s.add(randInt(minF, maxF));
    return Array.from(s).sort((a, b) => a - b);
  };
  const rows = pickUnique(4);
  const cols = pickUnique(4);
  const targetRow = randInt(0, 3);
  const targetCol = randInt(0, 3);
  return {
    rows,
    cols,
    targetRow,
    targetCol,
    product: rows[targetRow] * cols[targetCol],
  };
}

export const MultiplicationMatrix: React.FC<GameProps> = ({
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

  const puzzle = useMemo(() => makeMatrixRound(level), [level, round]);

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

  const handleCell = (r: number, c: number) => {
    if (paused || feedback) return;
    const pickedProduct = puzzle.rows[r] * puzzle.cols[c];
    const ok = pickedProduct === puzzle.product;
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
        ? `Spot on! ${puzzle.rows[r]} × ${puzzle.cols[c]} = ${puzzle.product}`
        : `${puzzle.rows[r]} × ${puzzle.cols[c]} = ${pickedProduct}, not ${puzzle.product}.`,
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
        setRound((x) => x + 1);
      }
    }, 850);
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Round {round + 1} of {ROUNDS}
        </span>
        <span>Click the (Row × Column) cell</span>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50/70 border border-orange-200/70 p-4 text-center">
        <div className="text-[11px] font-semibold uppercase tracking-wider text-orange-700">
          Target Product
        </div>
        <div className="text-4xl font-black text-stone-900 mt-1">{puzzle.product}</div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-center">
          <thead>
            <tr>
              <th className="p-2 text-xs font-bold text-stone-400">×</th>
              {puzzle.cols.map((col, ci) => (
                <th
                  key={col}
                  className={`p-2 text-sm font-bold rounded-t-lg ${
                    hintShown && ci === puzzle.targetCol
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-stone-700'
                  }`}
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {puzzle.rows.map((row, ri) => (
              <tr key={row}>
                <th
                  className={`p-2 text-sm font-bold rounded-l-lg ${
                    hintShown && ri === puzzle.targetRow
                      ? 'bg-amber-100 text-amber-900'
                      : 'text-stone-700'
                  }`}
                >
                  {row}
                </th>
                {puzzle.cols.map((col, ci) => (
                  <td key={col} className="p-1">
                    <button
                      type="button"
                      disabled={paused || Boolean(feedback)}
                      onClick={() => handleCell(ri, ci)}
                      aria-label={`${row} times ${col}`}
                      className="w-full h-11 rounded-xl border border-stone-200 bg-white hover:border-orange-400 hover:bg-orange-50 text-xs font-semibold text-stone-500 transition-colors cursor-pointer"
                    >
                      {row} × {col}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-start">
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
          {hintShown ? 'Row Highlighted' : 'Hint (-20% pts)'}
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>Look in row {puzzle.rows[puzzle.targetRow]}.</Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 4. DivisionRemainderDoors — Set Quotient & Remainder to unlock the division door
// ---------------------------------------------------------------------------

interface DivRound {
  dividend: number;
  divisor: number;
  quotient: number;
  remainder: number;
}

function makeDivRound(skill: number): DivRound {
  const divisor = randInt(3, skill === 0 ? 6 : 11);
  const quotient = randInt(2, skill === 0 ? 7 : 12);
  const remainder = randInt(0, divisor - 1);
  return {
    dividend: divisor * quotient + remainder,
    divisor,
    quotient,
    remainder,
  };
}

export const DivisionRemainderDoors: React.FC<GameProps> = ({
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
  const [qVal, setQVal] = useState(0);
  const [rVal, setRVal] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeDivRound(level), [level, round]);

  useEffect(() => {
    setQVal(0);
    setRVal(0);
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

  const handleUnlock = () => {
    if (paused || feedback) return;
    const ok = qVal === puzzle.quotient && rVal === puzzle.remainder;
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
        ? `Unlocked! ${puzzle.dividend} = ${puzzle.divisor} × ${puzzle.quotient} + ${puzzle.remainder}`
        : `Expected Quotient ${puzzle.quotient} R ${puzzle.remainder}.`,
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
          Door {round + 1} of {ROUNDS}
        </span>
        <span>Remainder must be less than {puzzle.divisor}</span>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-stone-900 to-stone-800 text-white p-5 text-center">
        <div className="text-[11px] uppercase tracking-wider text-orange-300 font-semibold">
          Division Lock
        </div>
        <div className="text-3xl font-black mt-1">
          {puzzle.dividend} ÷ {puzzle.divisor}
        </div>
        <div className="text-xs text-stone-300 mt-1">
          Current lock check: {puzzle.divisor} × {qVal} + {rVal} ={' '}
          <strong className="text-white">{puzzle.divisor * qVal + rVal}</strong>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
          <div className="text-xs font-semibold text-stone-500 mb-2">Quotient</div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setQVal((v) => Math.max(0, v - 1))}
              disabled={paused || Boolean(feedback)}
              aria-label="Decrease quotient"
              className="w-9 h-9 rounded-lg border border-stone-200 font-bold hover:bg-stone-100 cursor-pointer"
            >
              −
            </button>
            <span
              className="text-2xl font-black text-stone-900 w-10"
              data-testid="quotient-value"
            >
              {qVal}
            </span>
            <button
              type="button"
              onClick={() => setQVal((v) => v + 1)}
              disabled={paused || Boolean(feedback)}
              aria-label="Increase quotient"
              className="w-9 h-9 rounded-lg border border-stone-200 font-bold hover:bg-stone-100 cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
          <div className="text-xs font-semibold text-stone-500 mb-2">Remainder</div>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRVal((v) => Math.max(0, v - 1))}
              disabled={paused || Boolean(feedback)}
              aria-label="Decrease remainder"
              className="w-9 h-9 rounded-lg border border-stone-200 font-bold hover:bg-stone-100 cursor-pointer"
            >
              −
            </button>
            <span
              className="text-2xl font-black text-orange-600 w-10"
              data-testid="remainder-value"
            >
              {rVal}
            </span>
            <button
              type="button"
              onClick={() => setRVal((v) => Math.min(puzzle.divisor - 1, v + 1))}
              disabled={paused || Boolean(feedback)}
              aria-label="Increase remainder"
              className="w-9 h-9 rounded-lg border border-stone-200 font-bold hover:bg-stone-100 cursor-pointer"
            >
              +
            </button>
          </div>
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
          onClick={handleUnlock}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer"
        >
          Unlock Door
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          {puzzle.divisor} × {puzzle.quotient} = {puzzle.divisor * puzzle.quotient}, which
          is {puzzle.remainder} below {puzzle.dividend}.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};
