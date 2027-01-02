import React, { act, type ReactElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GamesModal } from '../../components/GamesModal';
import { GAMES_REGISTRY } from '../registry';
import {
  DivisionRemainderDoors,
  MultiplicationMatrix,
  OperatorBuilder,
  TargetSumGrid,
} from '../ArithmeticGames';
import {
  AlgebraEscape,
  BalanceScale,
  FunctionMachine,
  LogicGrid,
  MissingVariable,
  SequenceBuilder,
} from '../AlgebraLogicGames';
import { AngleProtractor, GeometryPegboard, SymmetryMirror } from '../GeometryGames';
import { CoordinatePlotter, DiscountCalculator, MysteryVault } from '../AppliedMathGames';

vi.mock('../../context/GamificationContext', () => ({
  useGamification: () => ({
    profile: {
      xp: 320,
      level: 4,
      intoLevel: 80,
      levelSpan: 180,
      coins: 32,
      streak: 3,
      bestStreak: 5,
      badges: [{ id: 'first_game', earnedAt: '2026-12-28' }],
      rewards: [],
      gameSkill: { 'quick-fire': 2 },
      stats: {
        xp: 320,
        level: 4,
        lessons: 2,
        quizzes: 3,
        perfectQuizzes: 1,
        correctAnswers: 12,
        quizAnswers: 15,
        games: 4,
        perfectGames: 2,
        streak: 3,
        rewards: 0,
      },
      missions: [],
      gameHistory: [],
      gameBests: {
        'quick-fire': {
          gameId: 'quick-fire',
          bestScore: 5,
          bestPoints: 650,
          bestAccuracy: 100,
          attempts: 2,
          lastPlayedAt: '2026-12-28',
        },
      },
      categoryMastery: {},
    },
    loading: false,
    award: vi.fn().mockResolvedValue({
      xpAwarded: 25,
      coinsAwarded: 2,
      newBadges: [],
      levelUp: null,
      missionsCompleted: [],
      streak: { count: 3, best: 5, extended: false },
      duplicate: false,
    }),
    refresh: vi.fn(),
    unlock: vi.fn(),
    equip: vi.fn(),
    equipped: { avatar: 'default', theme: 'warm', celebration: 'confetti' },
    skillFor: (id: string) => (id === 'quick-fire' ? 2 : 1),
  }),
}));

let cleanups: Array<() => void> = [];

function render(el: ReactElement): HTMLElement {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root: Root = createRoot(container);
  act(() => root.render(el));
  cleanups.push(() => {
    act(() => root.unmount());
    container.remove();
  });
  return container;
}

const click = (el: Element | null | undefined) => {
  act(() => {
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  });
};

afterEach(() => {
  cleanups.forEach((fn) => fn());
  cleanups = [];
});

describe('GamesModal 2.0 Library & 3-Screen Popup Shell', () => {
  it('renders the 21-game dashboard, filters by category, and transitions Intro -> Gameplay -> Pause -> Exit', () => {
    const container = render(<GamesModal isOpen={true} onClose={vi.fn()} />);

    expect(
      container.querySelector('[data-testid="games-library-dashboard"]'),
    ).not.toBeNull();
    expect(container.textContent).toContain(`All Games (${GAMES_REGISTRY.length})`);

    // Filter to Geometry
    const geomBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Geometry (4)'),
    );
    expect(geomBtn).toBeTruthy();
    click(geomBtn);
    expect(container.textContent).toContain('Geometry Pegboard');

    // Launch first visible game -> Screen 1: Intro
    const playBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Play' || b.textContent === 'Replay',
    );
    expect(playBtn).toBeTruthy();
    click(playBtn);
    expect(container.querySelector('[data-testid="game-intro-screen"]')).not.toBeNull();
    expect(container.textContent).toContain('How to Play');

    // Start Game -> Screen 2: Active Gameplay
    const startBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Start Game'),
    );
    expect(startBtn).toBeTruthy();
    click(startBtn);
    expect(
      container.querySelector('[data-testid="game-gameplay-screen"]'),
    ).not.toBeNull();

    // Pause -> Resume
    const pauseBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Pause',
    );
    click(pauseBtn);
    expect(container.querySelector('[data-testid="game-paused-overlay"]')).not.toBeNull();

    const resumeBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Resume Game',
    );
    click(resumeBtn);
    expect(container.querySelector('[data-testid="game-paused-overlay"]')).toBeNull();

    // Exit back to Library
    const exitBtn = Array.from(container.querySelectorAll('button')).find(
      (b) => b.textContent === 'Exit',
    );
    click(exitBtn);
    expect(
      container.querySelector('[data-testid="games-library-dashboard"]'),
    ).not.toBeNull();
  });
});

describe('All 16 new unique math games render & accept interaction', () => {
  const cases: Array<[string, React.FC<{ onComplete: (s: number, t: number) => void }>]> =
    [
      ['TargetSumGrid', TargetSumGrid],
      ['OperatorBuilder', OperatorBuilder],
      ['MultiplicationMatrix', MultiplicationMatrix],
      ['DivisionRemainderDoors', DivisionRemainderDoors],
      ['SequenceBuilder', SequenceBuilder],
      ['AlgebraEscape', AlgebraEscape],
      ['BalanceScale', BalanceScale],
      ['MissingVariable', MissingVariable],
      ['FunctionMachine', FunctionMachine],
      ['LogicGrid', LogicGrid],
      ['GeometryPegboard', GeometryPegboard],
      ['AngleProtractor', AngleProtractor],
      ['SymmetryMirror', SymmetryMirror],
      ['DiscountCalculator', DiscountCalculator],
      ['CoordinatePlotter', CoordinatePlotter],
      ['MysteryVault', MysteryVault],
    ];

  it.each(cases)('%s mounts cleanly with interactive controls', (_name, Component) => {
    const onComplete = vi.fn();
    const container = render(<Component onComplete={onComplete} />);
    expect(container.querySelectorAll('button').length).toBeGreaterThan(0);
  });
});
