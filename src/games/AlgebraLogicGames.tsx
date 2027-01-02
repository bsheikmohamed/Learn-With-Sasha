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
// 5. SequenceBuilder — Complete the missing tile in arithmetic/geometric/pattern sequences
// ---------------------------------------------------------------------------

interface SeqRound {
  terms: (number | null)[];
  missingIdx: number;
  answer: number;
  ruleLabel: string;
}

function makeSequenceRound(skill: number): SeqRound {
  const mode = skill === 0 ? 0 : randInt(0, skill >= 2 ? 2 : 1);
  let seq: number[] = [];
  let ruleLabel = '';
  if (mode === 0) {
    const start = randInt(2, 15);
    const step = randInt(2, skill === 0 ? 6 : 12);
    seq = Array.from({ length: 5 }, (_, i) => start + i * step);
    ruleLabel = `Add ${step} each step`;
  } else if (mode === 1) {
    const start = randInt(1, 4);
    const ratio = randInt(2, 3);
    seq = Array.from({ length: 5 }, (_, i) => start * ratio ** i);
    ruleLabel = `Multiply by ${ratio} each step`;
  } else {
    const a = randInt(1, 5);
    const b = randInt(2, 7);
    seq = [a, b];
    for (let i = 2; i < 5; i++) seq.push(seq[i - 1] + seq[i - 2]);
    ruleLabel = 'Each term is the sum of the previous two';
  }
  const missingIdx = randInt(2, 4);
  const answer = seq[missingIdx];
  const terms = seq.map((v, i) => (i === missingIdx ? null : v));
  return { terms, missingIdx, answer, ruleLabel };
}

export const SequenceBuilder: React.FC<GameProps> = ({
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
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeSequenceRound(level), [level, round]);

  useEffect(() => {
    setInput('');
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

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paused || feedback || !input.trim()) return;
    const val = Number(input.trim());
    const ok = Number.isFinite(val) && val === puzzle.answer;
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
        ? `Correct! ${puzzle.ruleLabel}.`
        : `Missing term was ${puzzle.answer} (${puzzle.ruleLabel}).`,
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
          Sequence {round + 1} of {ROUNDS}
        </span>
        <span>Type the missing tile</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 py-3">
        {puzzle.terms.map((t, i) => (
          <div
            key={i}
            className={`min-w-[3.2rem] px-3 h-14 rounded-xl flex items-center justify-center font-black text-lg border-2 ${
              t === null
                ? 'border-dashed border-orange-500 bg-orange-50 text-orange-600'
                : 'border-stone-200 bg-white text-stone-900'
            }`}
          >
            {t === null ? '?' : t}
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="flex items-center gap-2">
        <input
          type="number"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={paused || Boolean(feedback)}
          placeholder="Missing number"
          aria-label="Missing sequence value"
          className="flex-1 h-11 px-3 rounded-xl border border-stone-200 text-base font-semibold focus:outline-none focus:border-orange-500"
        />
        <button
          type="submit"
          disabled={paused || Boolean(feedback) || !input.trim()}
          className="px-5 h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Lock Tile
        </button>
      </form>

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
          {hintShown ? 'Rule Revealed' : 'Hint (-20% pts)'}
        </button>
      </div>

      {hintShown && !feedback && <Hint>Pattern rule: {puzzle.ruleLabel}.</Hint>}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 6. AlgebraEscape — Step-by-step inverse operations to isolate x & open door
// ---------------------------------------------------------------------------

interface EscapeRound {
  a: number;
  b: number;
  c: number;
  x: number;
}

function makeEscapeRound(skill: number): EscapeRound {
  const a = skill === 0 ? 1 : randInt(2, skill === 1 ? 5 : 8);
  const x = randInt(2, 12);
  const b = randInt(-9, 12) || 4;
  return { a, b, c: a * x + b, x };
}

export const AlgebraEscape: React.FC<GameProps> = ({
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

  const puzzle = useMemo(() => makeEscapeRound(level), [level, round]);
  const [curB, setCurB] = useState(puzzle.b);
  const [curC, setCurC] = useState(puzzle.c);
  const [curA, setCurA] = useState(puzzle.a);

  useEffect(() => {
    setCurA(puzzle.a);
    setCurB(puzzle.b);
    setCurC(puzzle.c);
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

  const applyInverse = (op: 'subB' | 'divA') => {
    if (paused || feedback) return;
    if (op === 'subB' && curB !== 0) {
      const nextC = curC - curB;
      setCurB(0);
      setCurC(nextC);
      if (curA === 1) finishRound(true, nextC === puzzle.x);
    } else if (op === 'divA' && curB === 0 && curA > 1) {
      const nextC = curC / curA;
      setCurA(1);
      setCurC(nextC);
      finishRound(true, nextC === puzzle.x);
    } else {
      finishRound(false, false);
    }
  };

  const finishRound = (validStep: boolean, ok: boolean) => {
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
        ? `Door opened! x = ${puzzle.x}`
        : validStep
          ? `Incorrect isolation, x = ${puzzle.x}`
          : 'Undo addition/subtraction before dividing by the coefficient!',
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

  const bSign = curB >= 0 ? `+ ${curB}` : `− ${Math.abs(curB)}`;

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Vault Door {round + 1} of {ROUNDS}
        </span>
        <span>Isolate x using inverse operations</span>
      </div>

      <div className="rounded-2xl bg-stone-900 text-white p-5 text-center">
        <div className="text-xs uppercase tracking-wider text-orange-300 font-semibold">
          Current Equation
        </div>
        <div className="text-3xl font-black mt-2 font-mono">
          {curA === 1 ? 'x' : `${curA}x`} {curB !== 0 ? bSign : ''} = {curC}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => applyInverse('subB')}
          disabled={paused || Boolean(feedback) || curB === 0}
          className="p-3.5 rounded-xl border-2 border-stone-200 bg-white hover:border-orange-500 font-semibold text-sm text-stone-800 disabled:opacity-40 cursor-pointer"
        >
          {curB >= 0
            ? `Subtract ${curB} from both sides`
            : `Add ${Math.abs(curB)} to both sides`}
        </button>
        <button
          type="button"
          onClick={() => applyInverse('divA')}
          disabled={paused || Boolean(feedback) || curA <= 1}
          className="p-3.5 rounded-xl border-2 border-stone-200 bg-white hover:border-orange-500 font-semibold text-sm text-stone-800 disabled:opacity-40 cursor-pointer"
        >
          Divide both sides by {curA}
        </button>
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
          {hintShown ? 'Hint Shown' : 'Hint (-20% pts)'}
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          {curB !== 0
            ? `First undo ${curB >= 0 ? `+ ${curB}` : `− ${Math.abs(curB)}`}.`
            : `Now divide both sides by ${curA}.`}
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 7. BalanceScale — Interactive SVG Balance Scale to deduce unknown x
// ---------------------------------------------------------------------------

interface ScaleRound {
  leftX: number;
  leftConst: number;
  rightConst: number;
  x: number;
}

function makeScaleRound(skill: number): ScaleRound {
  const leftX = skill === 0 ? 1 : randInt(2, 4);
  const x = randInt(2, 9);
  const leftConst = randInt(1, 8);
  return { leftX, leftConst, rightConst: leftX * x + leftConst, x };
}

export const BalanceScale: React.FC<GameProps> = ({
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
  const [guessX, setGuessX] = useState(1);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeScaleRound(level), [level, round]);

  useEffect(() => {
    setGuessX(1);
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

  const leftWeight = puzzle.leftX * guessX + puzzle.leftConst;
  const rightWeight = puzzle.rightConst;
  const diff = rightWeight - leftWeight;
  const tiltDeg = Math.max(-14, Math.min(14, diff * 1.4));

  const checkBalance = () => {
    if (paused || feedback) return;
    const ok = guessX === puzzle.x;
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
      text: ok ? `Balanced! x = ${puzzle.x}` : `Not balanced — x was ${puzzle.x}.`,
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
          Scale {round + 1} of {ROUNDS}
        </span>
        <span>
          {puzzle.leftX}x + {puzzle.leftConst} = {puzzle.rightConst}
        </span>
      </div>

      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 flex flex-col items-center">
        <svg
          viewBox="0 0 320 150"
          className="w-full max-w-[320px] h-36"
          aria-label="Interactive balance scale"
        >
          <polygon points="160,40 145,135 175,135" fill="#d6d3d1" />
          <rect x="115" y="135" width="90" height="8" rx="4" fill="#78716c" />
          <g transform={`rotate(${tiltDeg} 160 46)`}>
            <rect x="45" y="42" width="230" height="7" rx="3.5" fill="#f97316" />
            <circle cx="160" cy="46" r="6" fill="#1c1917" />
            {/* Left pan */}
            <line x1="65" y1="49" x2="65" y2="85" stroke="#78716c" strokeWidth="2" />
            <rect x="28" y="85" width="74" height="10" rx="5" fill="#1c1917" />
            <text
              x="65"
              y="79"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1c1917"
            >
              {puzzle.leftX}x + {puzzle.leftConst} ({leftWeight})
            </text>
            {/* Right pan */}
            <line x1="255" y1="49" x2="255" y2="85" stroke="#78716c" strokeWidth="2" />
            <rect x="218" y="85" width="74" height="10" rx="5" fill="#1c1917" />
            <text
              x="255"
              y="79"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#1c1917"
            >
              {rightWeight} kg
            </text>
          </g>
        </svg>

        <div className="flex items-center gap-3 mt-2">
          <button
            type="button"
            onClick={() => setGuessX((v) => Math.max(0, v - 1))}
            disabled={paused || Boolean(feedback)}
            aria-label="Decrease x"
            className="w-9 h-9 rounded-lg border border-stone-200 bg-white font-bold cursor-pointer"
          >
            −
          </button>
          <span className="text-xl font-black text-stone-900 min-w-[4.5rem] text-center">
            x = {guessX}
          </span>
          <button
            type="button"
            onClick={() => setGuessX((v) => v + 1)}
            disabled={paused || Boolean(feedback)}
            aria-label="Increase x"
            className="w-9 h-9 rounded-lg border border-stone-200 bg-white font-bold cursor-pointer"
          >
            +
          </button>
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
          onClick={checkBalance}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer"
        >
          Confirm Balance
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          Remove {puzzle.leftConst} from both pans: {puzzle.leftX}x ={' '}
          {puzzle.rightConst - puzzle.leftConst}.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 8. MissingVariable — Solve simultaneous a & b clues
// ---------------------------------------------------------------------------

interface VarRound {
  a: number;
  b: number;
  sum: number;
  diff: number;
  candidates: number[];
}

function makeVarRound(skill: number): VarRound {
  const b = randInt(2, skill === 0 ? 7 : 12);
  const diff = randInt(1, skill === 0 ? 6 : 10);
  const a = b + diff;
  const set = new Set([a, b]);
  while (set.size < 6) set.add(randInt(1, a + 5));
  return { a, b, sum: a + b, diff, candidates: shuffleArray(Array.from(set)) };
}

export const MissingVariable: React.FC<GameProps> = ({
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
  const [pickA, setPickA] = useState<number | null>(null);
  const [pickB, setPickB] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeVarRound(level), [level, round]);

  useEffect(() => {
    setPickA(null);
    setPickB(null);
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

  const assignValue = (val: number) => {
    if (paused || feedback) return;
    if (pickA === null) setPickA(val);
    else if (pickB === null) setPickB(val);
    else {
      setPickA(val);
      setPickB(null);
    }
  };

  const checkSolution = () => {
    if (paused || feedback || pickA === null || pickB === null) return;
    const ok = pickA === puzzle.a && pickB === puzzle.b;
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
        ? `Solved! a = ${puzzle.a}, b = ${puzzle.b}`
        : `Expected a = ${puzzle.a}, b = ${puzzle.b}.`,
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
          Puzzle {round + 1} of {ROUNDS}
        </span>
        <span>Tap chips to fill a and b</span>
      </div>

      <div className="rounded-2xl bg-orange-50 border border-orange-200 p-4 text-center space-y-1">
        <div className="text-lg font-bold text-stone-900 font-mono">
          a + b = {puzzle.sum} &nbsp;·&nbsp; a − b = {puzzle.diff}
        </div>
        <div className="flex items-center justify-center gap-4 pt-2">
          <div className="px-4 py-2 rounded-xl bg-white border border-stone-200 font-bold">
            a = <span className="text-orange-600">{pickA ?? '?'}</span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-white border border-stone-200 font-bold">
            b = <span className="text-orange-600">{pickB ?? '?'}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {puzzle.candidates.map((val) => (
          <button
            key={val}
            type="button"
            onClick={() => assignValue(val)}
            disabled={paused || Boolean(feedback)}
            className={`h-11 rounded-xl border-2 font-bold cursor-pointer ${
              pickA === val || pickB === val
                ? 'border-orange-500 bg-orange-500 text-white'
                : 'border-stone-200 bg-white hover:border-orange-300 text-stone-800'
            }`}
          >
            {val}
          </button>
        ))}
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
          onClick={checkSolution}
          disabled={pickA === null || pickB === null || paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Verify Pair
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>Add the two equations: 2a = {puzzle.sum + puzzle.diff}.</Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 9. FunctionMachine — Test inputs & deduce f(target) = ax + b
// ---------------------------------------------------------------------------

interface MachineRound {
  a: number;
  b: number;
  samples: number[];
  targetX: number;
  targetY: number;
}

function makeMachineRound(skill: number): MachineRound {
  const a = randInt(2, skill === 0 ? 4 : 7);
  const b = skill === 0 ? 0 : randInt(-5, 9);
  const targetX = randInt(5, 11);
  return { a, b, samples: [1, 2, 3], targetX, targetY: a * targetX + b };
}

export const FunctionMachine: React.FC<GameProps> = ({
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
  const [testX, setTestX] = useState(4);
  const [tested, setTested] = useState<Array<{ x: number; y: number }>>([]);
  const [guess, setGuess] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeMachineRound(level), [level, round]);

  useEffect(() => {
    setTested(puzzle.samples.map((x) => ({ x, y: puzzle.a * x + puzzle.b })));
    setGuess('');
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

  const runTest = () => {
    if (paused || feedback || testX === puzzle.targetX) return;
    if (!tested.some((t) => t.x === testX)) {
      setTested((prev) => [
        ...prev.slice(-4),
        { x: testX, y: puzzle.a * testX + puzzle.b },
      ]);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (paused || feedback || !guess.trim()) return;
    const val = Number(guess.trim());
    const ok = Number.isFinite(val) && val === puzzle.targetY;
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
        ? `Decoded! f(x) = ${puzzle.a}x ${puzzle.b >= 0 ? `+ ${puzzle.b}` : `− ${Math.abs(puzzle.b)}`}`
        : `f(${puzzle.targetX}) = ${puzzle.targetY}`,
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
          Machine {round + 1} of {ROUNDS}
        </span>
        <span>Probe inputs to find the hidden rule</span>
      </div>

      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-4 space-y-3">
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {tested.map((t) => (
            <div
              key={t.x}
              className="rounded-xl bg-white border border-stone-200 p-2 text-center"
            >
              <div className="text-[11px] text-stone-400">in: {t.x}</div>
              <div className="text-sm font-black text-stone-900">out: {t.y}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1">
          <span className="text-xs text-stone-600">Probe x =</span>
          <input
            type="number"
            value={testX}
            min={0}
            max={20}
            onChange={(e) => setTestX(Number(e.target.value))}
            className="w-16 h-8 px-2 rounded-lg border border-stone-200 text-sm font-semibold"
          />
          <button
            type="button"
            onClick={runTest}
            disabled={testX === puzzle.targetX || paused || Boolean(feedback)}
            className="px-3 h-8 rounded-lg bg-stone-800 text-white text-xs font-semibold disabled:opacity-40 cursor-pointer"
          >
            Run Machine
          </button>
        </div>
      </div>

      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="font-mono font-bold text-stone-800">f({puzzle.targetX}) =</span>
        <input
          type="number"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          disabled={paused || Boolean(feedback)}
          placeholder="Output"
          aria-label="Predicted output"
          className="flex-1 h-11 px-3 rounded-xl border border-stone-200 text-base font-semibold"
        />
        <button
          type="submit"
          disabled={paused || Boolean(feedback) || !guess.trim()}
          className="px-5 h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Predict
        </button>
      </form>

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
          {hintShown ? 'Slope Revealed' : 'Hint (-20% pts)'}
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>Every +1 increase in x adds {puzzle.a} to the output.</Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 10. LogicGrid — 3x3 Deductive Logic Matrix
// ---------------------------------------------------------------------------

interface LogicRound {
  names: string[];
  numbers: number[];
  solution: Record<string, number>;
  clues: string[];
}

const NAME_SETS = [
  ['Ava', 'Ben', 'Cam'],
  ['Mia', 'Leo', 'Zoe'],
  ['Kai', 'Nia', 'Eli'],
  ['Sam', 'Uma', 'Ray'],
];

function makeLogicRound(): LogicRound {
  const names = pickRandom(NAME_SETS);
  const base = randInt(3, 9);
  const numbers = [base, base + randInt(2, 5), base + randInt(7, 11)];
  const perm = shuffleArray(numbers);
  const solution = { [names[0]]: perm[0], [names[1]]: perm[1], [names[2]]: perm[2] };
  const maxName = names.reduce(
    (best, n) => (solution[n] > solution[best] ? n : best),
    names[0],
  );
  const minName = names.reduce(
    (best, n) => (solution[n] < solution[best] ? n : best),
    names[0],
  );
  const clues = [
    `${maxName} has the largest number (${solution[maxName]}).`,
    `${minName} has a smaller number than ${names.find((n) => n !== maxName && n !== minName)}.`,
    `Sum of ${names[0]} and ${names[1]} is ${solution[names[0]] + solution[names[1]]}.`,
  ];
  return { names, numbers, solution, clues };
}

export const LogicGrid: React.FC<GameProps> = ({
  skill = 1,
  difficulty,
  paused,
  onProgress,
  onComplete,
}) => {
  const LOGIC_ROUNDS = 4;
  const level = difficulty ?? skill;
  const getElapsed = useElapsedSeconds(paused);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pointsScore, setPointsScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [marks, setMarks] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeLogicRound(), [round]);

  useEffect(() => {
    setMarks({});
  }, [puzzle]);

  useEffect(() => {
    onProgress?.({
      score,
      total: LOGIC_ROUNDS,
      pointsScore,
      combo,
      maxCombo,
      hintsUsed,
      round: round + 1,
    });
  }, [score, pointsScore, combo, maxCombo, hintsUsed, round, onProgress]);

  const toggleCell = (name: string, num: number) => {
    if (paused || feedback) return;
    setMarks((prev) => ({ ...prev, [name]: num }));
  };

  const checkGrid = () => {
    if (paused || feedback || Object.keys(marks).length < 3) return;
    const ok = puzzle.names.every((n) => marks[n] === puzzle.solution[n]);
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
        ? 'Deduction complete!'
        : `Solution: ${puzzle.names.map((n) => `${n}=${puzzle.solution[n]}`).join(', ')}`,
    });

    window.setTimeout(() => {
      setFeedback(null);
      setHintShown(false);
      if (round + 1 >= LOGIC_ROUNDS) {
        onComplete(nextScore, LOGIC_ROUNDS, {
          pointsScore: nextPoints,
          maxCombo: nextMaxCombo,
          hintsUsed,
          durationSec: getElapsed(),
          accuracy: Math.round((nextScore / LOGIC_ROUNDS) * 100),
        });
      } else {
        setRound((r) => r + 1);
      }
    }, 950);
  };

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Case {round + 1} of {LOGIC_ROUNDS}
        </span>
        <span>Match 1 number per person</span>
      </div>

      <ul className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1 text-xs text-stone-700">
        {puzzle.clues.map((c, i) => (
          <li key={i}>• {c}</li>
        ))}
      </ul>

      <table className="w-full border-collapse text-center">
        <thead>
          <tr>
            <th className="p-2 text-left text-xs text-stone-400">Student</th>
            {puzzle.numbers.map((num) => (
              <th key={num} className="p-2 text-sm font-bold text-stone-700">
                {num}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {puzzle.names.map((name) => (
            <tr key={name} className="border-t border-stone-100">
              <th className="p-2 text-left text-sm font-bold text-stone-800">{name}</th>
              {puzzle.numbers.map((num) => {
                const active = marks[name] === num;
                return (
                  <td key={num} className="p-1">
                    <button
                      type="button"
                      onClick={() => toggleCell(name, num)}
                      disabled={paused || Boolean(feedback)}
                      aria-label={`${name} is ${num}`}
                      aria-pressed={active}
                      className={`w-full h-10 rounded-lg border font-bold text-sm cursor-pointer ${
                        active
                          ? 'border-orange-500 bg-orange-500 text-white'
                          : 'border-stone-200 bg-white hover:bg-orange-50 text-stone-400'
                      }`}
                    >
                      {active ? '✓' : '·'}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (!hintShown && !feedback) {
              setHintShown(true);
              setHintsUsed((h) => h + 1);
              setMarks((prev) => ({
                ...prev,
                [puzzle.names[0]]: puzzle.solution[puzzle.names[0]],
              }));
            }
          }}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'First Clue Placed' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={checkGrid}
          disabled={Object.keys(marks).length < 3 || paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Verify Logic
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          {puzzle.names[0]} is matched with {puzzle.solution[puzzle.names[0]]}.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};
