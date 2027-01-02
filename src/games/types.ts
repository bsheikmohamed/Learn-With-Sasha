/**
 * Game contracts — Mathematics Games 2.0 modular architecture.
 */
import type { ReactNode } from 'react';

export type GameCategory =
  'arithmetic' | 'algebra' | 'geometry' | 'fractions' | 'reasoning';

export type GameSessionPhase =
  'READY' | 'PLAYING' | 'PAUSED' | 'FEEDBACK' | 'COMPLETED' | 'RESULTS' | 'EXITED';

export interface GameRunMetrics {
  pointsScore?: number;
  maxCombo?: number;
  hintsUsed?: number;
  durationSec?: number;
  difficulty?: number;
  accuracy?: number;
}

export interface GameProgressSnapshot {
  score: number;
  total: number;
  pointsScore: number;
  combo: number;
  maxCombo: number;
  hintsUsed: number;
  round: number;
}

export interface GameProps {
  /** Called once when the student finishes every round. */
  onComplete: (score: number, total: number, metrics?: GameRunMetrics) => void;
  /** Restart the run when this token changes (the shell bumps it). */
  runToken?: number | string;
  /** Adaptive difficulty 0 (Beginner) .. 3 (Expert). Defaults to 1 (Intermediate). */
  difficulty?: number;
  /** Alias for difficulty used by existing adaptive games (0..3). */
  skill?: number;
  /** Optional active lesson topic context. */
  topic?: string;
  /** True while the popup shell is paused; games with timers should pause. */
  paused?: boolean;
  /** Optional live progress callback for the popup HUD. */
  onProgress?: (progress: GameProgressSnapshot) => void;
}

export type GameIconKey =
  | 'pie'
  | 'ruler'
  | 'zap'
  | 'equal'
  | 'shapes'
  | 'grid'
  | 'calculator'
  | 'lock'
  | 'scale'
  | 'compass'
  | 'percent'
  | 'target'
  | 'sparkles'
  | 'cpu'
  | 'puzzle';

export interface GameMeta {
  id: string;
  title: string;
  tagline: string;
  description?: string;
  objective: string;
  instructions: string[];
  category: GameCategory;
  estimatedMinutes: number;
  icon: GameIconKey;
  /** Concept tags used by the recommendation engine. */
  concepts: string[];
  /** Optional custom render helper. */
  render?: (props: GameProps) => ReactNode;
}
