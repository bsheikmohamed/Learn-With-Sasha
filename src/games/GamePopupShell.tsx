import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { GameEntry } from './registry';
import { CATEGORY_META, GAMES_REGISTRY } from './registry';
import type { GameProgressSnapshot, GameRunMetrics, GameSessionPhase } from './types';
import { comboMultiplier, DIFFICULTY_NAMES, potentialXpForDifficulty } from './engine';
import type { AwardResult, GameBestRecord } from '../lib/gamification-types';
import { BADGE_META } from '../lib/gamification';

interface GamePopupShellProps {
  game: GameEntry;
  initialSkill: number;
  topic?: string;
  bestRecord?: GameBestRecord;
  onExitToLibrary: () => void;
  onLaunchGame?: (game: GameEntry) => void;
  onRecordResult: (
    game: GameEntry,
    score: number,
    total: number,
    difficulty: number,
    metrics: GameRunMetrics,
  ) => Promise<AwardResult | null>;
}

function formatClock(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const GamePopupShell: React.FC<GamePopupShellProps> = ({
  game,
  initialSkill,
  topic,
  bestRecord,
  onExitToLibrary,
  onLaunchGame,
  onRecordResult,
}) => {
  const [phase, setPhase] = useState<GameSessionPhase>('READY');
  const [difficulty, setDifficulty] = useState<number>(
    Math.max(0, Math.min(3, initialSkill)),
  );
  const [runKey, setRunKey] = useState(1);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [progress, setProgress] = useState<GameProgressSnapshot>({
    score: 0,
    total: 5,
    pointsScore: 0,
    combo: 0,
    maxCombo: 0,
    hintsUsed: 0,
    round: 1,
  });
  const [finalSummary, setFinalSummary] = useState<{
    score: number;
    total: number;
    metrics: Required<
      Pick<
        GameRunMetrics,
        'pointsScore' | 'maxCombo' | 'hintsUsed' | 'durationSec' | 'accuracy'
      >
    >;
    awardResult: AwardResult | null;
    isNewBest: boolean;
  } | null>(null);

  useEffect(() => {
    setPhase('READY');
    setDifficulty(Math.max(0, Math.min(3, initialSkill)));
    setElapsedSec(0);
    setFinalSummary(null);
  }, [game.id, initialSkill]);

  useEffect(() => {
    if (phase !== 'PLAYING') return;
    const id = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  const cat = CATEGORY_META[game.category];
  const GameComponent = game.component;

  const startNewRun = () => {
    setElapsedSec(0);
    setFinalSummary(null);
    setProgress({
      score: 0,
      total: 5,
      pointsScore: 0,
      combo: 0,
      maxCombo: 0,
      hintsUsed: 0,
      round: 1,
    });
    setRunKey((k) => k + 1);
    setPhase('PLAYING');
  };

  const handleGameComplete = useCallback(
    async (score: number, total: number, rawMetrics?: GameRunMetrics) => {
      const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;
      const metrics: Required<
        Pick<
          GameRunMetrics,
          'pointsScore' | 'maxCombo' | 'hintsUsed' | 'durationSec' | 'accuracy'
        >
      > = {
        pointsScore: rawMetrics?.pointsScore ?? score * 100,
        maxCombo: rawMetrics?.maxCombo ?? 0,
        hintsUsed: rawMetrics?.hintsUsed ?? 0,
        durationSec: rawMetrics?.durationSec ?? Math.max(1, elapsedSec),
        accuracy: rawMetrics?.accuracy ?? accuracy,
      };
      const isNewBest =
        !bestRecord ||
        metrics.pointsScore > bestRecord.bestPoints ||
        metrics.accuracy > bestRecord.bestAccuracy;

      setPhase('RESULTS');
      const awardResult = await onRecordResult(game, score, total, difficulty, metrics);
      setFinalSummary({ score, total, metrics, awardResult, isNewBest });
    },
    [bestRecord, difficulty, elapsedSec, game, onRecordResult],
  );

  const recommendations = useMemo(
    () =>
      GAMES_REGISTRY.filter(
        (g) => g.id !== game.id && g.category === game.category,
      ).slice(0, 2),
    [game.id, game.category],
  );

  // -------------------------------------------------------------------------
  // SCREEN 1: INTRO (READY)
  // -------------------------------------------------------------------------
  if (phase === 'READY') {
    return (
      <div className="space-y-5" data-testid="game-intro-screen">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onExitToLibrary}
            className="text-xs font-semibold text-stone-500 hover:text-orange-600 cursor-pointer"
          >
            ← Back to Library
          </button>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${cat.badgeBg}`}
          >
            {cat.label}
          </span>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-orange-50 via-amber-50/70 to-white border border-orange-200/80 p-5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-2xl font-black text-stone-900 tracking-tight">
                {game.title}
              </h3>
              <p className="text-sm text-stone-600 mt-1">{game.objective}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-orange-700">
                Est. Time
              </div>
              <div className="text-sm font-bold text-stone-900">
                ~{game.estimatedMinutes} min
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {game.concepts.map((c) => (
              <span
                key={c}
                className="px-2.5 py-0.5 rounded-full bg-white border border-stone-200 text-[11px] font-medium text-stone-700"
              >
                {c}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
              How to Play
            </div>
            <ol className="space-y-1.5 text-sm text-stone-700 list-decimal list-inside">
              {game.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Select Difficulty
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DIFFICULTY_NAMES.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setDifficulty(idx)}
                  aria-pressed={difficulty === idx}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    difficulty === idx
                      ? 'border-orange-500 bg-orange-500 text-white shadow-xs'
                      : 'border-stone-200 bg-stone-50 text-stone-700 hover:border-orange-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs text-stone-600 pt-1 border-t border-stone-100">
              <span>
                Potential XP:{' '}
                <strong className="text-orange-600">
                  +{potentialXpForDifficulty(difficulty)} XP
                </strong>
              </span>
              {bestRecord ? (
                <span>
                  Best:{' '}
                  <strong className="text-stone-900">{bestRecord.bestAccuracy}%</strong> (
                  {bestRecord.bestPoints} pts)
                </span>
              ) : (
                <span>First run bonus ready!</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-1">
          <button
            type="button"
            onClick={onExitToLibrary}
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            Back to Library
          </button>
          <button
            type="button"
            onClick={startNewRun}
            className="px-6 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold shadow-sm cursor-pointer"
          >
            Start Game →
          </button>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // SCREEN 3: RESULTS
  // -------------------------------------------------------------------------
  if (phase === 'RESULTS') {
    const summary = finalSummary;
    const acc = summary?.metrics.accuracy ?? 0;
    const earnedBadges = (summary?.awardResult?.newBadges ?? [])
      .map((id) => BADGE_META.find((b) => b.id === id))
      .filter(Boolean);

    return (
      <div className="space-y-5" data-testid="game-results-screen">
        <div className="rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white p-6 text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold">
            {summary?.isNewBest ? '★ New Personal Best!' : 'Session Complete'}
          </div>
          <h3 className="text-2xl font-black">{game.title}</h3>
          <div className="text-4xl font-black text-orange-400">
            {summary ? `${summary.score}/${summary.total}` : 'Saving...'}
          </div>
          <p className="text-xs text-stone-300">
            {acc >= 90
              ? 'Master-level precision! Your adaptive skill is climbing.'
              : acc >= 60
                ? 'Solid run! Try a higher difficulty or aim for a longer combo.'
                : 'Great practice run — review the hints and try again!'}
          </p>
        </div>

        {summary && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
              <div className="text-[11px] text-stone-500">Accuracy</div>
              <div className="text-xl font-black text-stone-900">
                {summary.metrics.accuracy}%
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
              <div className="text-[11px] text-stone-500">Score</div>
              <div className="text-xl font-black text-orange-600">
                {summary.metrics.pointsScore}
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
              <div className="text-[11px] text-stone-500">Max Combo</div>
              <div className="text-xl font-black text-stone-900">
                {summary.metrics.maxCombo}x
              </div>
            </div>
            <div className="rounded-xl border border-stone-200 bg-white p-3 text-center">
              <div className="text-[11px] text-stone-500">Time</div>
              <div className="text-xl font-black text-stone-900">
                {formatClock(summary.metrics.durationSec)}
              </div>
            </div>
          </div>
        )}

        {summary?.awardResult && (
          <div className="rounded-xl border border-orange-200 bg-orange-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-orange-700">
                Rewards Earned
              </div>
              <div className="text-sm font-semibold text-stone-800 mt-0.5">
                {summary.awardResult.duplicate
                  ? 'Daily XP already claimed for this game — personal best & mastery updated!'
                  : `+${summary.awardResult.xpAwarded} XP · +${summary.awardResult.coinsAwarded} Coins`}
              </div>
            </div>
            {summary.awardResult.levelUp && (
              <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-black">
                Level {summary.awardResult.levelUp.to} Reached!
              </span>
            )}
          </div>
        )}

        {earnedBadges.length > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-800">
              Achievements Unlocked
            </div>
            <div className="flex flex-wrap gap-2">
              {earnedBadges.map((b) => (
                <div
                  key={b!.id}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-amber-200 text-xs font-bold text-stone-800"
                >
                  <span>{b!.icon}</span>
                  <span>{b!.title}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {recommendations.length > 0 && onLaunchGame && (
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Recommended Next
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {recommendations.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onLaunchGame(rec)}
                  className="text-left p-3 rounded-xl border border-stone-200 bg-white hover:border-orange-400 transition-colors cursor-pointer"
                >
                  <div className="font-bold text-sm text-stone-900">{rec.title}</div>
                  <div className="text-xs text-stone-500 mt-0.5">{rec.tagline}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={() => setPhase('READY')}
            className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
          >
            Change Difficulty
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitToLibrary}
              className="px-4 py-2 rounded-xl border border-stone-200 text-sm font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Return to Library
            </button>
            <button
              type="button"
              onClick={startNewRun}
              className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
            >
              Play Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // SCREEN 2: ACTIVE GAMEPLAY (PLAYING / PAUSED)
  // -------------------------------------------------------------------------
  const pct =
    progress.total > 0
      ? Math.min(100, Math.round((progress.round / progress.total) * 100))
      : 0;
  const mult = comboMultiplier(progress.combo);

  return (
    <div className="space-y-4 relative" data-testid="game-gameplay-screen">
      {/* Top HUD */}
      <div className="rounded-2xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-black text-sm text-stone-900">{game.title}</span>
            <span className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-[11px] font-semibold text-stone-600">
              {DIFFICULTY_NAMES[difficulty]}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="px-2 py-1 rounded-lg bg-white border border-stone-200 font-bold text-stone-800">
              Pts: {progress.pointsScore}
            </span>
            {progress.combo >= 2 && (
              <span className="px-2 py-1 rounded-lg bg-orange-500 text-white font-black">
                {progress.combo}x ({mult}x)
              </span>
            )}
            <span className="px-2 py-1 rounded-lg bg-white border border-stone-200 font-mono font-semibold text-stone-700">
              {formatClock(elapsedSec)}
            </span>
            <button
              type="button"
              onClick={() => setPhase((p) => (p === 'PAUSED' ? 'PLAYING' : 'PAUSED'))}
              className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              {phase === 'PAUSED' ? 'Resume' : 'Pause'}
            </button>
            <button
              type="button"
              onClick={startNewRun}
              className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white font-semibold text-stone-700 hover:bg-stone-100 cursor-pointer"
            >
              Restart
            </button>
            <button
              type="button"
              onClick={onExitToLibrary}
              className="px-2.5 py-1 rounded-lg border border-stone-200 bg-white font-semibold text-stone-600 hover:text-orange-600 cursor-pointer"
            >
              Exit
            </button>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-stone-200 overflow-hidden">
          <div
            className="h-full bg-orange-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Active Game Surface */}
      <div className="relative rounded-2xl border border-stone-200 bg-white p-4 sm:p-5">
        <GameComponent
          key={runKey}
          skill={difficulty}
          difficulty={difficulty}
          paused={phase === 'PAUSED'}
          topic={topic}
          onProgress={setProgress}
          onComplete={handleGameComplete}
        />

        {phase === 'PAUSED' && (
          <div
            className="absolute inset-0 z-10 rounded-2xl bg-stone-900/75 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-6 text-white text-center"
            data-testid="game-paused-overlay"
          >
            <div className="text-xl font-black">Game Paused</div>
            <p className="text-xs text-stone-300 max-w-xs">
              Take a breather! Your current round and combo are preserved.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPhase('PLAYING')}
                className="px-5 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-bold cursor-pointer"
              >
                Resume Game
              </button>
              <button
                type="button"
                onClick={startNewRun}
                className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold cursor-pointer"
              >
                Restart
              </button>
              <button
                type="button"
                onClick={onExitToLibrary}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-200 text-sm font-semibold cursor-pointer"
              >
                Exit to Library
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
