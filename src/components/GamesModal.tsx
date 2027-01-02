import React, { useCallback, useMemo, useState } from 'react';
import Modal from './Modal';
import { useGamification } from '../context/GamificationContext';
import { BADGE_META, levelTitle } from '../lib/gamification';
import {
  CATEGORY_META,
  GAMES_REGISTRY,
  getDailyChallengeGame,
  type GameEntry,
} from '../games/registry';
import { GamePopupShell } from '../games/GamePopupShell';
import { DIFFICULTY_NAMES } from '../games/engine';
import type { GameCategory, GameRunMetrics } from '../games/types';
import type { AwardResult } from '../lib/gamification-types';

interface GamesModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic?: string;
  initialGame?: string | null;
}

const ICON_MAP: Record<GameEntry['icon'], string> = {
  pie: '🥧',
  ruler: '📏',
  zap: '⚡',
  equal: '⚖️',
  shapes: '📐',
  grid: '🔢',
  calculator: '🧮',
  lock: '🔐',
  scale: '⚖️',
  compass: '🧭',
  percent: '🏷️',
  target: '🎯',
  sparkles: '✨',
  cpu: '⚙️',
  puzzle: '🧩',
};

const ALL_CATEGORIES: Array<{ id: 'all' | GameCategory; label: string }> = [
  { id: 'all', label: 'All Games' },
  { id: 'arithmetic', label: 'Arithmetic' },
  { id: 'algebra', label: 'Algebra' },
  { id: 'geometry', label: 'Geometry' },
  { id: 'fractions', label: 'Fractions & Applied' },
  { id: 'reasoning', label: 'Logic' },
];

export const GamesModal: React.FC<GamesModalProps> = ({
  isOpen,
  onClose,
  topic,
  initialGame,
}) => {
  const { profile, award, skillFor } = useGamification();
  const [activeGame, setActiveGame] = useState<GameEntry | null>(() =>
    initialGame ? (GAMES_REGISTRY.find((g) => g.id === initialGame) ?? null) : null,
  );

  React.useEffect(() => {
    if (!isOpen) return;
    if (initialGame) {
      setActiveGame(GAMES_REGISTRY.find((g) => g.id === initialGame) ?? null);
    }
  }, [isOpen, initialGame]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | GameCategory>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'played' | 'unplayed' | 'perfected'
  >('all');

  const dailyChallenge = useMemo(() => getDailyChallengeGame(), []);
  const gameBests = profile?.gameBests ?? {};
  const gameHistory = profile?.gameHistory ?? [];
  const categoryMastery = profile?.categoryMastery ?? {};

  const featuredGame = useMemo(() => {
    const unplayed = GAMES_REGISTRY.find(
      (g) => !gameBests[g.id] && g.id !== dailyChallenge.id,
    );
    return unplayed ?? GAMES_REGISTRY[0];
  }, [gameBests, dailyChallenge.id]);

  const filteredGames = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GAMES_REGISTRY.filter((g) => {
      if (category !== 'all' && g.category !== category) return false;
      const best = gameBests[g.id];
      if (statusFilter === 'played' && !best) return false;
      if (statusFilter === 'unplayed' && best) return false;
      if (statusFilter === 'perfected' && (!best || best.bestAccuracy < 100))
        return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.tagline.toLowerCase().includes(q) ||
        g.concepts.some((c) => c.toLowerCase().includes(q))
      );
    });
  }, [search, category, statusFilter, gameBests]);

  const handleClose = () => {
    setActiveGame(null);
    onClose();
  };

  const handleRecordResult = useCallback(
    async (
      game: GameEntry,
      score: number,
      total: number,
      difficulty: number,
      metrics: GameRunMetrics,
    ): Promise<AwardResult | null> => {
      return award({
        kind: 'game',
        subject: game.id,
        score,
        total,
        gameId: game.id,
        category: game.category,
        difficulty,
        pointsScore: metrics.pointsScore,
        maxCombo: metrics.maxCombo,
        hintsUsed: metrics.hintsUsed,
        durationSec: metrics.durationSec,
        label: `${game.title} (${score}/${total})`,
      });
    },
    [award],
  );

  const earnedBadgeIds = new Set((profile?.badges ?? []).map((b) => b.id));
  const gameBadges = BADGE_META.filter((b) =>
    [
      'first_game',
      'games_10',
      'game_master',
      'math_explorer',
      'games_20',
      'combo_king',
      'arithmetic_champ',
      'algebra_apprentice',
      'geometry_genius',
      'fraction_master',
    ].includes(b.id),
  );

  const discoveredCount = Object.keys(gameBests).length;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={activeGame ? activeGame.title : 'Mathematics Games 2.0'}
      panelClassName="max-w-[min(70rem,calc(100vw-2rem))]"
    >
      {activeGame ? (
        <GamePopupShell
          game={activeGame}
          initialSkill={skillFor(activeGame.id)}
          topic={topic}
          bestRecord={gameBests[activeGame.id]}
          onExitToLibrary={() => setActiveGame(null)}
          onLaunchGame={(next) => setActiveGame(next)}
          onRecordResult={handleRecordResult}
        />
      ) : (
        <div className="space-y-6" data-testid="games-library-dashboard">
          {/* Hero Gamification Stats Bar */}
          <div className="rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-white p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-5 gap-3 items-center">
            <div className="col-span-2 sm:col-span-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-orange-300">
                Learn With Sasha Arcade
              </div>
              <div className="text-lg sm:text-xl font-black mt-0.5">
                Level {profile?.level ?? 1} · {levelTitle(profile?.level ?? 1)}
              </div>
              <div className="mt-2 h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-orange-500"
                  style={{
                    width: `${
                      profile && profile.levelSpan > 0
                        ? Math.min(
                            100,
                            Math.round((profile.intoLevel / profile.levelSpan) * 100),
                          )
                        : 10
                    }%`,
                  }}
                />
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 text-center">
              <div className="text-[11px] text-stone-300">Total XP</div>
              <div className="text-lg font-black text-orange-400">{profile?.xp ?? 0}</div>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 text-center">
              <div className="text-[11px] text-stone-300">Streak</div>
              <div className="text-lg font-black">{profile?.streak ?? 0}d 🔥</div>
            </div>
            <div className="rounded-xl bg-white/10 p-2.5 text-center">
              <div className="text-[11px] text-stone-300">Explored</div>
              <div className="text-lg font-black">
                {discoveredCount}/{GAMES_REGISTRY.length}
              </div>
            </div>
          </div>

          {/* Daily Challenge & Featured Game */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div className="rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50/70 p-4 flex items-center justify-between gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-orange-500 text-white text-[10px] font-bold uppercase tracking-wider">
                  Daily Challenge
                </span>
                <h3 className="text-base font-black text-stone-900 mt-1.5">
                  {ICON_MAP[dailyChallenge.icon]} {dailyChallenge.title}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">{dailyChallenge.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame(dailyChallenge)}
                className="shrink-0 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
              >
                Play Daily
              </button>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-4 flex items-center justify-between gap-3">
              <div>
                <span className="inline-block px-2 py-0.5 rounded-full bg-stone-900 text-white text-[10px] font-bold uppercase tracking-wider">
                  Featured Next
                </span>
                <h3 className="text-base font-black text-stone-900 mt-1.5">
                  {ICON_MAP[featuredGame.icon]} {featuredGame.title}
                </h3>
                <p className="text-xs text-stone-600 mt-0.5">{featuredGame.tagline}</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveGame(featuredGame)}
                className="shrink-0 px-4 py-2 rounded-xl border border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Launch
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search 21 math games or concepts (e.g. fractions, angles, algebra)..."
                aria-label="Search math games"
                className="flex-1 h-10 px-3.5 rounded-xl border border-stone-200 bg-white text-sm focus:outline-none focus:border-orange-500"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                aria-label="Filter by completion status"
                className="h-10 px-3 rounded-xl border border-stone-200 bg-white text-xs font-semibold text-stone-700"
              >
                <option value="all">All Statuses</option>
                <option value="played">Played</option>
                <option value="unplayed">Not Played Yet</option>
                <option value="perfected">100% Perfected</option>
              </select>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {ALL_CATEGORIES.map((c) => {
                const count =
                  c.id === 'all'
                    ? GAMES_REGISTRY.length
                    : GAMES_REGISTRY.filter((g) => g.category === c.id).length;
                const active = category === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCategory(c.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-orange-500 border-orange-500 text-white'
                        : 'bg-white border-stone-200 text-stone-600 hover:border-orange-300'
                    }`}
                  >
                    {c.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* 21-Game Grid */}
          {filteredGames.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
              No math games match your current search or filters.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredGames.map((g) => {
                const cat = CATEGORY_META[g.category];
                const best = gameBests[g.id];
                const rating = skillFor(g.id);
                return (
                  <div
                    key={g.id}
                    className="rounded-2xl border border-stone-200 bg-white hover:border-orange-400 transition-all p-4 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${cat.badgeBg}`}
                        >
                          {cat.shortLabel}
                        </span>
                        <span className="text-[11px] font-semibold text-stone-500">
                          {DIFFICULTY_NAMES[rating]} · ~{g.estimatedMinutes}m
                        </span>
                      </div>

                      <div className="flex items-center gap-2 mt-2.5">
                        <span className="text-xl" aria-hidden="true">
                          {ICON_MAP[g.icon]}
                        </span>
                        <h4 className="font-extrabold text-base text-stone-900">
                          {g.title}
                        </h4>
                      </div>
                      <p className="text-xs text-stone-600 mt-1">{g.tagline}</p>

                      <div className="flex flex-wrap gap-1 mt-2.5">
                        {g.concepts.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 rounded-md bg-stone-100 text-[10px] font-medium text-stone-600"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2.5 border-t border-stone-100 flex items-center justify-between gap-2">
                      <div className="text-[11px] text-stone-500">
                        {best ? (
                          <span>
                            Best:{' '}
                            <strong className="text-stone-900">
                              {best.bestAccuracy}%
                            </strong>{' '}
                            · {best.bestPoints} pts
                          </span>
                        ) : (
                          <span>Unplayed</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveGame(g)}
                        className="px-3.5 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-bold cursor-pointer"
                      >
                        {best ? 'Replay' : 'Play'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Topic Mastery, Recently Played & Achievements */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-2">
            {/* Topic Mastery */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Topic Mastery
              </div>
              {(
                [
                  'arithmetic',
                  'algebra',
                  'geometry',
                  'fractions',
                  'reasoning',
                ] as GameCategory[]
              ).map((catKey) => {
                const m = categoryMastery[catKey];
                const pct = m?.avgAccuracy ?? 0;
                return (
                  <div key={catKey} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-stone-700">
                        {CATEGORY_META[catKey].shortLabel}
                      </span>
                      <span className="text-stone-500">
                        {m ? `${pct}% (${m.attempts} runs)` : '0 runs'}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-stone-100 overflow-hidden">
                      <div
                        className="h-full bg-orange-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recently Played */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Recently Played
              </div>
              {gameHistory.length === 0 ? (
                <p className="text-xs text-stone-500">
                  Play any game above to start tracking your runs, combos, and personal
                  bests.
                </p>
              ) : (
                <ul className="space-y-2">
                  {gameHistory.slice(0, 5).map((h) => {
                    const entry = GAMES_REGISTRY.find((g) => g.id === h.gameId);
                    return (
                      <li
                        key={h.id}
                        className="flex items-center justify-between text-xs border-b border-stone-100 pb-1.5 last:border-0"
                      >
                        <span className="font-semibold text-stone-800">
                          {entry?.title ?? h.gameId}
                        </span>
                        <span className="text-stone-600">
                          {h.score}/{h.total} · {h.pointsScore} pts
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Game Achievements */}
            <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
              <div className="text-xs font-bold uppercase tracking-wider text-stone-500">
                Arcade Achievements
              </div>
              <div className="grid grid-cols-2 gap-2">
                {gameBadges.slice(0, 6).map((b) => {
                  const unlocked = earnedBadgeIds.has(b.id);
                  return (
                    <div
                      key={b.id}
                      className={`rounded-xl border p-2 text-xs ${
                        unlocked
                          ? 'border-amber-200 bg-amber-50/70 text-stone-900'
                          : 'border-stone-100 bg-stone-50 text-stone-400'
                      }`}
                    >
                      <div className="font-bold flex items-center gap-1">
                        <span>{b.icon}</span>
                        <span className="truncate">{b.title}</span>
                      </div>
                      <div className="text-[10px] mt-0.5 line-clamp-1">
                        {b.description}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};

export default GamesModal;
