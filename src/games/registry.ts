import React from 'react';
import type { GameCategory, GameMeta, GameProps } from './types';
import FractionMatch from './FractionMatch';
import NumberLineGame from './NumberLineGame';
import QuickFire from './QuickFire';
import EquationMatch from './EquationMatch';
import ShapeSnap from './ShapeSnap';
import {
  DivisionRemainderDoors,
  MultiplicationMatrix,
  OperatorBuilder,
  TargetSumGrid,
} from './ArithmeticGames';
import {
  AlgebraEscape,
  BalanceScale,
  FunctionMachine,
  LogicGrid,
  MissingVariable,
  SequenceBuilder,
} from './AlgebraLogicGames';
import { AngleProtractor, GeometryPegboard, SymmetryMirror } from './GeometryGames';
import { CoordinatePlotter, DiscountCalculator, MysteryVault } from './AppliedMathGames';

export interface GameEntry extends GameMeta {
  component: React.FC<GameProps>;
}

export const CATEGORY_META: Record<
  GameCategory,
  {
    label: string;
    shortLabel: string;
    accent: string;
    badgeBg: string;
    description: string;
  }
> = {
  arithmetic: {
    label: 'Arithmetic & Fluency',
    shortLabel: 'Arithmetic',
    accent: 'text-orange-700',
    badgeBg: 'bg-orange-50 border-orange-200 text-orange-700',
    description: 'Mental speed, operations, factors, and division mastery',
  },
  algebra: {
    label: 'Algebra & Equations',
    shortLabel: 'Algebra',
    accent: 'text-amber-700',
    badgeBg: 'bg-amber-50 border-amber-200 text-amber-800',
    description: 'Variables, inverse operations, balance scales, and functions',
  },
  geometry: {
    label: 'Geometry & Spatial',
    shortLabel: 'Geometry',
    accent: 'text-emerald-700',
    badgeBg: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    description: 'Polygons, area, angles, symmetry, and visual reasoning',
  },
  fractions: {
    label: 'Fractions & Applied',
    shortLabel: 'Fractions & Applied',
    accent: 'text-sky-700',
    badgeBg: 'bg-sky-50 border-sky-200 text-sky-700',
    description: 'Proportions, number lines, percentages, and coordinate planes',
  },
  reasoning: {
    label: 'Logic & Patterns',
    shortLabel: 'Logic',
    accent: 'text-violet-700',
    badgeBg: 'bg-violet-50 border-violet-200 text-violet-700',
    description: 'Sequences, deductive grids, and multi-clue code cracking',
  },
};

export const GAMES_REGISTRY: GameEntry[] = [
  // --- Arithmetic (5) ---
  {
    id: 'quick-fire',
    title: 'Quick Fire',
    tagline: 'Beat the 45-second arithmetic sprint',
    objective:
      'Solve as many rapid arithmetic problems as possible before the timer runs out.',
    instructions: [
      'Read the arithmetic prompt and type your answer or pick from the quick options.',
      'Build consecutive streaks to earn higher combo multipliers.',
      'Adaptive difficulty scales number ranges as your skill grows.',
    ],
    category: 'arithmetic',
    estimatedMinutes: 2,
    icon: 'zap',
    concepts: ['Arithmetic', 'Mental Math', 'Multiplication'],
    component: QuickFire,
  },
  {
    id: 'target-sum-grid',
    title: 'Target Sum Grid',
    tagline: 'Pick number tiles that add up to the target',
    objective:
      'Select the exact combination of number tiles on the grid whose sum equals the target.',
    instructions: [
      'Check the target sum and how many tiles are required for the round.',
      'Tap tiles on the grid to toggle them into your active sum.',
      'Submit once your selected tiles match the target sum.',
    ],
    category: 'arithmetic',
    estimatedMinutes: 3,
    icon: 'grid',
    concepts: ['Addition', 'Number Sense', 'Combinations'],
    component: TargetSumGrid,
  },
  {
    id: 'operator-builder',
    title: 'Operator Builder',
    tagline: 'Place +, −, ×, ÷ to hit the target result',
    objective:
      'Choose the right operators between given numbers while respecting order of operations.',
    instructions: [
      'Use the operator buttons below each slot to switch between +, −, ×, and ÷.',
      'Remember that × and ÷ evaluate before + and −.',
      'Test your equation when the live preview matches the target.',
    ],
    category: 'arithmetic',
    estimatedMinutes: 3,
    icon: 'calculator',
    concepts: ['Order of Operations', 'Arithmetic', 'PEMDAS'],
    component: OperatorBuilder,
  },
  {
    id: 'multiplication-matrix',
    title: 'Multiplication Matrix',
    tagline: 'Find the factor intersection for each product',
    objective:
      'Locate the row and column factor pair whose product equals the target number.',
    instructions: [
      'Read the target product displayed at the top.',
      'Scan the row and column headers to find two factors that multiply to it.',
      'Click the intersection cell to score.',
    ],
    category: 'arithmetic',
    estimatedMinutes: 2,
    icon: 'grid',
    concepts: ['Multiplication', 'Factors', 'Times Tables'],
    component: MultiplicationMatrix,
  },
  {
    id: 'division-remainder-doors',
    title: 'Division Doors',
    tagline: 'Dial quotient and remainder to unlock the vault',
    objective:
      'Compute both the whole-number quotient and remainder for each division problem.',
    instructions: [
      'Adjust the Quotient and Remainder steppers for the given division.',
      'Watch the live check equation: divisor × quotient + remainder.',
      'Remember the remainder must always be smaller than the divisor.',
    ],
    category: 'arithmetic',
    estimatedMinutes: 3,
    icon: 'lock',
    concepts: ['Division', 'Remainders', 'Number Theory'],
    component: DivisionRemainderDoors,
  },

  // --- Algebra (5) ---
  {
    id: 'equation-match',
    title: 'Equation Match',
    tagline: 'Solve linear equations and match expressions',
    objective: 'Find the value of x that satisfies each linear equation.',
    instructions: [
      'Inspect the equation on screen and isolate the unknown variable.',
      'Select the matching solution before moving to the next round.',
      'Higher skill introduces two-step and negative-term equations.',
    ],
    category: 'algebra',
    estimatedMinutes: 3,
    icon: 'equal',
    concepts: ['Linear Equations', 'Algebra', 'Solving for x'],
    component: EquationMatch,
  },
  {
    id: 'algebra-escape',
    title: 'Algebra Escape',
    tagline: 'Apply inverse operations step-by-step',
    objective:
      'Unlock each vault door by applying inverse operations in the right order.',
    instructions: [
      'First undo addition or subtraction on both sides of the equation.',
      'Then divide both sides by the coefficient of x.',
      'Complete all 5 doors cleanly for a perfect score.',
    ],
    category: 'algebra',
    estimatedMinutes: 3,
    icon: 'lock',
    concepts: ['Inverse Operations', 'Two-Step Equations', 'Algebra'],
    component: AlgebraEscape,
  },
  {
    id: 'balance-scale',
    title: 'Balance Scale',
    tagline: 'Level the SVG scale to weigh unknown x',
    objective:
      'Adjust the value of x until both pans of the balance scale weigh the same.',
    instructions: [
      'Compare the algebraic weight on the left pan with the known weight on the right.',
      'Use − and + to test values of x and watch the beam tilt.',
      'Confirm when the beam is perfectly level.',
    ],
    category: 'algebra',
    estimatedMinutes: 3,
    icon: 'scale',
    concepts: ['Equations', 'Equality', 'Algebraic Modeling'],
    component: BalanceScale,
  },
  {
    id: 'missing-variable',
    title: 'Missing Variable',
    tagline: 'Crack simultaneous sum and difference clues',
    objective: 'Find the pair of values (a, b) that satisfies both equations at once.',
    instructions: [
      'Read both the sum (a + b) and difference (a − b) equations.',
      'Tap number chips to assign a and b.',
      'Verify your pair once both variables are filled.',
    ],
    category: 'algebra',
    estimatedMinutes: 3,
    icon: 'puzzle',
    concepts: ['Systems of Equations', 'Simultaneous Clues', 'Algebra'],
    component: MissingVariable,
  },
  {
    id: 'function-machine',
    title: 'Function Machine',
    tagline: 'Probe inputs and decode the hidden rule',
    objective: 'Test inputs through the function machine to deduce f(x) = ax + b.',
    instructions: [
      'Review the sample input/output cards.',
      'Optionally probe extra x values with Run Machine to see the pattern.',
      'Enter the predicted output for the target x.',
    ],
    category: 'algebra',
    estimatedMinutes: 4,
    icon: 'cpu',
    concepts: ['Functions', 'Linear Rules', 'Input-Output'],
    component: FunctionMachine,
  },

  // --- Geometry (4) ---
  {
    id: 'shape-snap',
    title: 'Shape Snap',
    tagline: 'Identify polygons, angles, and properties',
    objective: 'Match geometric shapes and properties under time and accuracy pressure.',
    instructions: [
      'Inspect the visual shape or geometric property clue.',
      'Select the matching shape name or angle property.',
      'Keep your streak alive for bonus combo points.',
    ],
    category: 'geometry',
    estimatedMinutes: 2,
    icon: 'shapes',
    concepts: ['Geometry', 'Polygons', 'Angles'],
    component: ShapeSnap,
  },
  {
    id: 'geometry-pegboard',
    title: 'Geometry Pegboard',
    tagline: 'Plot vertices to build a target-area polygon',
    objective:
      'Place polygon vertices on the 5×5 pegboard to match the exact target area.',
    instructions: [
      'Click pegs on the SVG board to place the required number of vertices.',
      'Watch the live area readout update as you build your triangle or rectangle.',
      'Click Check Area when your polygon matches the target.',
    ],
    category: 'geometry',
    estimatedMinutes: 3,
    icon: 'compass',
    concepts: ['Area', 'Polygons', 'Coordinate Geometry'],
    component: GeometryPegboard,
  },
  {
    id: 'angle-protractor',
    title: 'Angle Protractor',
    tagline: 'Rotate the ray to construct exact angles',
    objective:
      'Use the interactive protractor to dial the requested acute, right, or obtuse angle.',
    instructions: [
      'Drag the slider or use fine-step degree buttons (+1°, +5°, +15°).',
      'Watch the orange ray sweep across the protractor arc.',
      'Lock the angle within tolerance to score.',
    ],
    category: 'geometry',
    estimatedMinutes: 3,
    icon: 'compass',
    concepts: ['Angles', 'Protractor', 'Complementary Angles'],
    component: AngleProtractor,
  },
  {
    id: 'symmetry-mirror',
    title: 'Symmetry Mirror',
    tagline: 'Reflect patterns across the mirror axis',
    objective:
      'Complete the exact mirror reflection of the pattern across the vertical axis.',
    instructions: [
      'Study the shaded cells on the left side of the orange mirror line.',
      'Click cells on the right grid to mirror each shaded square.',
      'Check Symmetry once the two halves match.',
    ],
    category: 'geometry',
    estimatedMinutes: 3,
    icon: 'sparkles',
    concepts: ['Line Symmetry', 'Reflections', 'Spatial Reasoning'],
    component: SymmetryMirror,
  },

  // --- Fractions & Applied (4) ---
  {
    id: 'fraction-match',
    title: 'Fraction Match',
    tagline: 'Pair equivalent fractions & visual slices',
    objective: 'Match equivalent fractions and shaded area models.',
    instructions: [
      'Compare fraction bars, pie slices, and reduced fractions.',
      'Match equivalent pairs across rounds.',
      'Avoid mismatches to protect your combo multiplier.',
    ],
    category: 'fractions',
    estimatedMinutes: 3,
    icon: 'pie',
    concepts: ['Fractions', 'Equivalence', 'Ratios'],
    component: FractionMatch,
  },
  {
    id: 'number-line',
    title: 'Number Line',
    tagline: 'Place decimals, negatives, and roots accurately',
    objective:
      'Locate exact positions on the number line for fractions, decimals, and integers.',
    instructions: [
      'Read the target value and inspect the number line bounds.',
      'Slide or click along the line to place your marker.',
      'Closer placements earn full accuracy credit.',
    ],
    category: 'fractions',
    estimatedMinutes: 3,
    icon: 'ruler',
    concepts: ['Number Line', 'Decimals', 'Negative Numbers'],
    component: NumberLineGame,
  },
  {
    id: 'discount-calculator',
    title: 'Discount Lab',
    tagline: 'Compute percentage discounts on real price tags',
    objective: 'Calculate the final sale price after applying percentage discounts.',
    instructions: [
      'Read the original list price and the percentage off badge.',
      'Compute the discount amount and subtract from the list price.',
      'Enter the final sale price to apply the tag.',
    ],
    category: 'fractions',
    estimatedMinutes: 3,
    icon: 'percent',
    concepts: ['Percentages', 'Discounts', 'Applied Math'],
    component: DiscountCalculator,
  },
  {
    id: 'coordinate-plotter',
    title: 'Coordinate Plotter',
    tagline: 'Plot points and reflections on the XY plane',
    objective: 'Click the exact (x, y) intersection on the Cartesian coordinate grid.',
    instructions: [
      'Start from the origin (0, 0) where the dark axes cross.',
      'Move horizontally by x, then vertically by y.',
      'Click the intersection dot and lock your coordinate.',
    ],
    category: 'fractions',
    estimatedMinutes: 3,
    icon: 'target',
    concepts: ['Cartesian Plane', 'Ordered Pairs', 'Reflections'],
    component: CoordinatePlotter,
  },

  // --- Reasoning & Logic (3) ---
  {
    id: 'sequence-builder',
    title: 'Sequence Builder',
    tagline: 'Spot the rule and fill the missing tile',
    objective:
      'Deduce arithmetic, geometric, or Fibonacci-style rules to complete sequences.',
    instructions: [
      'Compare consecutive terms to find the constant difference or ratio.',
      'Type the missing number for the dashed orange tile.',
      'Lock the tile to advance.',
    ],
    category: 'reasoning',
    estimatedMinutes: 3,
    icon: 'sparkles',
    concepts: ['Sequences', 'Patterns', 'Number Rules'],
    component: SequenceBuilder,
  },
  {
    id: 'logic-grid',
    title: 'Logic Grid',
    tagline: 'Use deductive clues to solve the 3×3 matrix',
    objective: 'Match each student to their unique number using three logical clues.',
    instructions: [
      'Read all three clues carefully above the grid.',
      'Click cells to assign one number to each student.',
      'Verify Logic once all three rows have a match.',
    ],
    category: 'reasoning',
    estimatedMinutes: 4,
    icon: 'grid',
    concepts: ['Deductive Reasoning', 'Logic Matrices', 'Problem Solving'],
    component: LogicGrid,
  },
  {
    id: 'mystery-vault',
    title: 'Mystery Vault',
    tagline: 'Crack the 3-digit code from number clues',
    objective: 'Combine prime, parity, and digit-sum clues to dial the vault code.',
    instructions: [
      'Read the three number-theory clues for the vault.',
      'Spin each of the three digit wheels with ▲ and ▼.',
      'Click Open Vault when your 3-digit code satisfies every clue.',
    ],
    category: 'reasoning',
    estimatedMinutes: 4,
    icon: 'lock',
    concepts: ['Prime Numbers', 'Parity', 'Multi-Clue Logic'],
    component: MysteryVault,
  },
];

export function getGameById(id: string): GameEntry | undefined {
  return GAMES_REGISTRY.find((g) => g.id === id);
}

/** Deterministic daily challenge game based on YYYY-MM-DD. */
export function getDailyChallengeGame(
  dateIso = new Date().toISOString().slice(0, 10),
): GameEntry {
  let hash = 2166136261;
  for (let i = 0; i < dateIso.length; i++) {
    hash ^= dateIso.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const idx = (hash >>> 0) % GAMES_REGISTRY.length;
  return GAMES_REGISTRY[idx];
}
