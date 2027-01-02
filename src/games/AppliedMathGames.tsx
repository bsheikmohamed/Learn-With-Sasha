import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { GameProps } from './types';
import { isPrime, pickRandom, randInt, scoreForAnswer } from './engine';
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
// 14. DiscountCalculator — Calculate sale prices & percentages interactively
// ---------------------------------------------------------------------------

interface DiscountRound {
  item: string;
  originalPrice: number;
  discountPct: number;
  finalPrice: number;
}

const ITEMS = [
  'Graphing Calculator',
  'Geometry Kit',
  'Backpack',
  'Notebook Bundle',
  'Math Board Game',
];

function makeDiscountRound(skill: number): DiscountRound {
  const pctChoices = skill === 0 ? [10, 20, 25, 50] : [10, 15, 20, 25, 30, 40];
  const discountPct = pickRandom(pctChoices);
  const originalPrice = randInt(2, 10) * 20;
  return {
    item: pickRandom(ITEMS),
    originalPrice,
    discountPct,
    finalPrice: originalPrice - (originalPrice * discountPct) / 100,
  };
}

export const DiscountCalculator: React.FC<GameProps> = ({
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

  const puzzle = useMemo(() => makeDiscountRound(level), [level, round]);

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
    const ok = Number.isFinite(val) && Math.abs(val - puzzle.finalPrice) < 0.01;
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
        ? `Sold! $${puzzle.originalPrice} − ${puzzle.discountPct}% = $${puzzle.finalPrice}`
        : `Sale price was $${puzzle.finalPrice}.`,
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
          Tag {round + 1} of {ROUNDS}
        </span>
        <span>Enter the final sale price</span>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 border border-orange-200 p-5 flex items-center justify-between">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-orange-700">
            {puzzle.item}
          </div>
          <div className="text-2xl font-black text-stone-900 mt-1">
            List Price: ${puzzle.originalPrice}
          </div>
        </div>
        <div className="px-4 py-2 rounded-xl bg-orange-500 text-white text-center">
          <div className="text-xl font-black">{puzzle.discountPct}% OFF</div>
        </div>
      </div>

      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="text-xl font-black text-stone-700">$</span>
        <input
          type="number"
          step="0.01"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={paused || Boolean(feedback)}
          placeholder="Final sale price"
          aria-label="Final sale price"
          className="flex-1 h-11 px-3 rounded-xl border border-stone-200 text-base font-semibold"
        />
        <button
          type="submit"
          disabled={paused || Boolean(feedback) || !input.trim()}
          className="px-5 h-11 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Apply Tag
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
          {hintShown ? 'Savings Shown' : 'Hint (-20% pts)'}
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          {puzzle.discountPct}% of ${puzzle.originalPrice} = $
          {(puzzle.originalPrice * puzzle.discountPct) / 100} saved.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 15. CoordinatePlotter — Click (x, y) on an interactive Cartesian plane
// ---------------------------------------------------------------------------

interface CoordRound {
  x: number;
  y: number;
  prompt: string;
}

function makeCoordRound(skill: number): CoordRound {
  const x = randInt(-4, 4);
  const y = randInt(-4, 4);
  if (skill >= 2 && randInt(0, 1) === 1) {
    return {
      x,
      y,
      prompt: `Plot the reflection of (${x}, ${-y}) across the X-axis`,
    };
  }
  return { x, y, prompt: `Plot point (${x}, ${y})` };
}

export const CoordinatePlotter: React.FC<GameProps> = ({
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
  const [picked, setPicked] = useState<{ x: number; y: number } | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeCoordRound(level), [level, round]);

  useEffect(() => {
    setPicked(null);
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

  const checkPlot = () => {
    if (paused || feedback || !picked) return;
    const ok = picked.x === puzzle.x && picked.y === puzzle.y;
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
        ? `Plotted (${puzzle.x}, ${puzzle.y})!`
        : `Target point was (${puzzle.x}, ${puzzle.y}).`,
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

  const toSvgX = (x: number) => 125 + x * 24;
  const toSvgY = (y: number) => 125 - y * 24;

  return (
    <QuestionIn key={round} className="space-y-4">
      <div className="flex items-center justify-between text-xs text-stone-500">
        <span>
          Point {round + 1} of {ROUNDS}
        </span>
        <span>
          Selected:{' '}
          <strong className="text-stone-900">
            {picked ? `(${picked.x}, ${picked.y})` : 'None'}
          </strong>
        </span>
      </div>

      <div className="rounded-xl bg-orange-50 border border-orange-200 px-4 py-2 text-center font-bold text-stone-900">
        {puzzle.prompt}
      </div>

      <div className="flex justify-center">
        <svg
          viewBox="0 0 250 250"
          className="w-60 h-60 rounded-2xl border border-stone-200 bg-white"
        >
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((v) => (
            <React.Fragment key={v}>
              <line
                x1={toSvgX(v)}
                y1={15}
                x2={toSvgX(v)}
                y2={235}
                stroke={v === 0 ? '#1c1917' : '#e7e5e4'}
                strokeWidth={v === 0 ? 2 : 1}
              />
              <line
                x1={15}
                y1={toSvgY(v)}
                x2={235}
                y2={toSvgY(v)}
                stroke={v === 0 ? '#1c1917' : '#e7e5e4'}
                strokeWidth={v === 0 ? 2 : 1}
              />
            </React.Fragment>
          ))}
          {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((y) =>
            [-4, -3, -2, -1, 0, 1, 2, 3, 4].map((x) => {
              const isPicked = picked?.x === x && picked?.y === y;
              return (
                <circle
                  key={`${x},${y}`}
                  cx={toSvgX(x)}
                  cy={toSvgY(y)}
                  r={isPicked ? 7 : 4.5}
                  fill={isPicked ? '#f97316' : 'rgba(120,113,108,0.28)'}
                  className="cursor-pointer"
                  onClick={() => !paused && !feedback && setPicked({ x, y })}
                  role="button"
                  aria-label={`Plot (${x}, ${y})`}
                />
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
        <button
          type="button"
          onClick={checkPlot}
          disabled={!picked || paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          Lock Coordinate
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          Move {puzzle.x >= 0 ? `${puzzle.x} right` : `${Math.abs(puzzle.x)} left`} from
          the center, then{' '}
          {puzzle.y >= 0 ? `${puzzle.y} up` : `${Math.abs(puzzle.y)} down`}.
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};

// ---------------------------------------------------------------------------
// 16. MysteryVault — Multi-clue combination dial vault
// ---------------------------------------------------------------------------

interface VaultRound {
  code: [number, number, number];
  clues: string[];
}

function makeVaultRound(): VaultRound {
  const primes = [2, 3, 5, 7];
  const d1 = pickRandom(primes);
  const d2 = randInt(1, 9);
  const d3 = randInt(1, 4) * 2;
  return {
    code: [d1, d2, d3],
    clues: [
      `Digit 1 is a single-digit prime and equals ${d1}.`,
      `Digit 1 + Digit 2 = ${d1 + d2}.`,
      `Digit 3 is even, and all three digits sum to ${d1 + d2 + d3}.`,
    ],
  };
}

export const MysteryVault: React.FC<GameProps> = ({
  skill = 1,
  difficulty,
  paused,
  onProgress,
  onComplete,
}) => {
  const VAULT_ROUNDS = 4;
  const level = difficulty ?? skill;
  const getElapsed = useElapsedSeconds(paused);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [pointsScore, setPointsScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [wheels, setWheels] = useState<[number, number, number]>([0, 0, 0]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const puzzle = useMemo(() => makeVaultRound(), [round]);

  useEffect(() => {
    setWheels([0, 0, 0]);
  }, [puzzle]);

  useEffect(() => {
    onProgress?.({
      score,
      total: VAULT_ROUNDS,
      pointsScore,
      combo,
      maxCombo,
      hintsUsed,
      round: round + 1,
    });
  }, [score, pointsScore, combo, maxCombo, hintsUsed, round, onProgress]);

  const spin = (idx: 0 | 1 | 2, delta: number) => {
    if (paused || feedback) return;
    setWheels((prev) => {
      const next: [number, number, number] = [...prev] as [number, number, number];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
  };

  const crackVault = () => {
    if (paused || feedback) return;
    const ok =
      wheels[0] === puzzle.code[0] &&
      wheels[1] === puzzle.code[1] &&
      wheels[2] === puzzle.code[2];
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
        ? `Vault cracked! Code: ${puzzle.code.join('-')}`
        : `Code was ${puzzle.code.join('-')}.`,
    });

    window.setTimeout(() => {
      setFeedback(null);
      setHintShown(false);
      if (round + 1 >= VAULT_ROUNDS) {
        onComplete(nextScore, VAULT_ROUNDS, {
          pointsScore: nextPoints,
          maxCombo: nextMaxCombo,
          hintsUsed,
          durationSec: getElapsed(),
          accuracy: Math.round((nextScore / VAULT_ROUNDS) * 100),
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
          Vault {round + 1} of {VAULT_ROUNDS}
        </span>
        <span>Dial the 3-digit combination</span>
      </div>

      <ul className="rounded-xl bg-stone-50 border border-stone-200 p-3 space-y-1 text-xs text-stone-700">
        {puzzle.clues.map((c, i) => (
          <li key={i}>• {c}</li>
        ))}
      </ul>

      <div className="flex items-center justify-center gap-4 py-2">
        {([0, 1, 2] as const).map((idx) => (
          <div key={idx} className="flex flex-col items-center gap-1.5">
            <button
              type="button"
              onClick={() => spin(idx, 1)}
              disabled={paused || Boolean(feedback)}
              aria-label={`Increase digit ${idx + 1}`}
              className="w-12 h-8 rounded-lg border border-stone-200 bg-white font-bold hover:bg-orange-50 cursor-pointer"
            >
              ▲
            </button>
            <div className="w-14 h-16 rounded-xl bg-stone-900 text-white font-black text-3xl flex items-center justify-center">
              {wheels[idx]}
            </div>
            <button
              type="button"
              onClick={() => spin(idx, -1)}
              disabled={paused || Boolean(feedback)}
              aria-label={`Decrease digit ${idx + 1}`}
              className="w-12 h-8 rounded-lg border border-stone-200 bg-white font-bold hover:bg-orange-50 cursor-pointer"
            >
              ▼
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            if (!hintShown && !feedback) {
              setHintShown(true);
              setHintsUsed((h) => h + 1);
              setWheels((prev) => [puzzle.code[0], prev[1], prev[2]]);
            }
          }}
          disabled={hintShown || Boolean(feedback)}
          className="px-3 py-1.5 rounded-lg text-xs font-medium border border-stone-200 text-stone-600 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
        >
          {hintShown ? 'Digit 1 Locked' : 'Hint (-20% pts)'}
        </button>
        <button
          type="button"
          onClick={crackVault}
          disabled={paused || Boolean(feedback)}
          className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold cursor-pointer"
        >
          Open Vault
        </button>
      </div>

      {hintShown && !feedback && (
        <Hint>
          First digit is {puzzle.code[0]} (
          {isPrime(puzzle.code[0]) ? 'prime' : 'composite'}).
        </Hint>
      )}
      {feedback && <AnswerFeedback ok={feedback.ok}>{feedback.text}</AnswerFeedback>}
    </QuestionIn>
  );
};
