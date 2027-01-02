/**
 * Shared Mathematical Concepts, Timeline & Step-by-Step Diagram Renderer
 *
 * Powers the animated Main Mathematics Board (EducationalBoard.ts) behind Sasha
 * and the accessible mobile/portrait Math Concepts drawer (LandingPage.tsx).
 */

export type NoticeStage =
  'INTRODUCTION' | 'CONSTRUCTION' | 'EXPLANATION' | 'DISPLAY' | 'TRANSITION';

export type NoticeTransitionBehaviour =
  'crossfade-slide' | 'wipe-grid' | 'radial-dissolve';

export interface NoticeAnimationStep {
  id: string;
  label: string;
  start: number;
  end: number;
}

export interface NoticeStageDurations {
  introduction: number;
  construction: number;
  explanation: number;
  display: number;
  transition: number;
}

export interface NoticeConcept {
  id: 'pythagoras' | 'coordinate' | 'fibonacci' | 'trigonometry' | 'algebra';
  indexLabel: string;
  title: string;
  shortTitle: string;
  formula: string;
  secondaryFormula: string;
  annotation: string;
  animationSequence: readonly NoticeAnimationStep[];
  stageDurations: NoticeStageDurations;
  transitionBehaviour: NoticeTransitionBehaviour;
}

export interface NoticeBoardState {
  index: number;
  total: number;
  conceptId: NoticeConcept['id'];
  title: string;
  shortTitle: string;
  stage: NoticeStage;
  paused: boolean;
}

export type NoticeControlAction =
  | { id: string; type: 'select'; index: number; label: string }
  | { id: string; type: 'prev'; label: string }
  | { id: string; type: 'togglePause'; label: string }
  | { id: string; type: 'next'; label: string };

const DEFAULT_STAGE_DURATIONS: NoticeStageDurations = {
  introduction: 0.85,
  construction: 4.4,
  explanation: 1.15,
  display: 4.2,
  transition: 0.75,
};

export const MATH_CONCEPTS: readonly NoticeConcept[] = [
  {
    id: 'pythagoras',
    indexLabel: '01',
    title: '01 · PYTHAGOREAN THEOREM',
    shortTitle: 'Pythagoras',
    formula: 'a² + b² = c²',
    secondaryFormula: 'A = ½ · a · b',
    annotation:
      'Right triangle: square on hypotenuse c equals sum of squares on legs a, b',
    animationSequence: [
      { id: 'outline', label: '1. Construct right triangle', start: 0.0, end: 0.34 },
      { id: 'labels', label: '2. Label sides a, b, c', start: 0.3, end: 0.56 },
      { id: 'rightAngle', label: '3. Highlight 90° right angle', start: 0.52, end: 0.78 },
      { id: 'formula', label: '4. Derive a² + b² = c²', start: 0.74, end: 1.0 },
    ],
    stageDurations: { ...DEFAULT_STAGE_DURATIONS },
    transitionBehaviour: 'crossfade-slide',
  },
  {
    id: 'coordinate',
    indexLabel: '02',
    title: '02 · COORDINATE GEOMETRY',
    shortTitle: 'Coordinates',
    formula: 'y = x + 1',
    secondaryFormula: 'm = Δy / Δx = 1',
    annotation:
      'Cartesian plane: linear relation traced through (-2, -1), (0, 1), and (2, 3)',
    animationSequence: [
      { id: 'axes', label: '1. Draw X and Y axes', start: 0.0, end: 0.24 },
      { id: 'grid', label: '2. Subdivide coordinate grid', start: 0.2, end: 0.44 },
      { id: 'points', label: '3. Plot ordered pairs', start: 0.4, end: 0.64 },
      { id: 'line', label: '4. Trace connecting line', start: 0.6, end: 0.84 },
      { id: 'labels', label: '5. Label coordinates', start: 0.8, end: 1.0 },
    ],
    stageDurations: { ...DEFAULT_STAGE_DURATIONS },
    transitionBehaviour: 'wipe-grid',
  },
  {
    id: 'fibonacci',
    indexLabel: '03',
    title: '03 · FIBONACCI SEQUENCE',
    shortTitle: 'Fibonacci',
    formula: '1, 1, 2, 3, 5, 8, 13...',
    secondaryFormula: 'Fₙ = Fₙ₋₁ + Fₙ₋₂  (φ ≈ 1.618)',
    annotation: 'Recursive growth forms tiled squares and a golden-ratio spiral',
    animationSequence: [
      { id: 'sequence', label: '1. Reveal number sequence', start: 0.0, end: 0.34 },
      { id: 'squares', label: '2. Build geometric squares', start: 0.3, end: 0.66 },
      { id: 'spiral', label: '3. Trace Fibonacci spiral', start: 0.62, end: 1.0 },
    ],
    stageDurations: { ...DEFAULT_STAGE_DURATIONS },
    transitionBehaviour: 'radial-dissolve',
  },
  {
    id: 'trigonometry',
    indexLabel: '04',
    title: '04 · TRIGONOMETRY',
    shortTitle: 'Trigonometry',
    formula: 'sin²θ + cos²θ = 1',
    secondaryFormula: 'P(θ) = (cos θ, sin θ)',
    annotation:
      'Unit circle (r = 1): angle θ projects onto horizontal cos θ and vertical sin θ',
    animationSequence: [
      { id: 'circle', label: '1. Draw unit circle (r = 1)', start: 0.0, end: 0.26 },
      { id: 'radius', label: '2. Draw radius vector', start: 0.22, end: 0.44 },
      { id: 'angle', label: '3. Highlight angle θ', start: 0.4, end: 0.62 },
      { id: 'projections', label: '4. Project sin θ & cos θ', start: 0.58, end: 0.84 },
      { id: 'labels', label: '5. Label trigonometric ratios', start: 0.8, end: 1.0 },
    ],
    stageDurations: { ...DEFAULT_STAGE_DURATIONS },
    transitionBehaviour: 'crossfade-slide',
  },
  {
    id: 'algebra',
    indexLabel: '05',
    title: '05 · ALGEBRA',
    shortTitle: 'Algebra',
    formula: '2x + 4 = 10',
    secondaryFormula: 'x = 3',
    annotation:
      'Balanced inverse operations preserve equality at every transformation step',
    animationSequence: [
      { id: 'step1', label: '1. Given: 2x + 4 = 10', start: 0.0, end: 0.24 },
      { id: 'step2', label: '2. Subtract 4 from both sides', start: 0.22, end: 0.5 },
      { id: 'step3', label: '3. Simplify to 2x = 6', start: 0.46, end: 0.74 },
      { id: 'step4', label: '4. Divide by 2 → x = 3', start: 0.7, end: 1.0 },
    ],
    stageDurations: { ...DEFAULT_STAGE_DURATIONS, construction: 4.8 },
    transitionBehaviour: 'wipe-grid',
  },
];

export const NOTICE_CONCEPTS = MATH_CONCEPTS;

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function easeOutCubic(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}

export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function stepProgress(
  constructionProgress: number,
  steps: readonly NoticeAnimationStep[],
  id: string,
): number {
  const found = steps.find((s) => s.id === id);
  if (!found) return 1;
  const span = Math.max(0.001, found.end - found.start);
  return easeOutCubic((constructionProgress - found.start) / span);
}

function drawPartialPolyline(
  ctx: CanvasRenderingContext2D,
  points: ReadonlyArray<[number, number]>,
  progress: number,
  closed = false,
) {
  const p = clamp01(progress);
  if (p <= 0 || points.length < 2) return;

  const pts = closed ? [...points, points[0]] : points;
  const segLengths: number[] = [];
  let totalLen = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const dx = pts[i + 1][0] - pts[i][0];
    const dy = pts[i + 1][1] - pts[i][1];
    const len = Math.hypot(dx, dy);
    segLengths.push(len);
    totalLen += len;
  }
  if (totalLen <= 0) return;

  let remaining = totalLen * p;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < segLengths.length; i++) {
    const segLen = segLengths[i];
    if (remaining <= 0) break;
    if (remaining >= segLen) {
      ctx.lineTo(pts[i + 1][0], pts[i + 1][1]);
      remaining -= segLen;
    } else {
      const ratio = remaining / segLen;
      const nx = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * ratio;
      const ny = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * ratio;
      ctx.lineTo(nx, ny);
      remaining = 0;
    }
  }
  ctx.stroke();
}

export function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

export function fitMonospaceText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  weight: number,
  maxPx: number,
  minPx: number,
) {
  let size = maxPx;
  while (size > minPx) {
    ctx.font = `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 1;
  }
  ctx.font = `${weight} ${size}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.fillText(text, x, y);
}

function drawPythagorasDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  cProg: number,
) {
  const outlineP = stepProgress(cProg, concept.animationSequence, 'outline');
  const labelsP = stepProgress(cProg, concept.animationSequence, 'labels');
  const rightAngleP = stepProgress(cProg, concept.animationSequence, 'rightAngle');

  const A: [number, number] = [148, 540];
  const B: [number, number] = [452, 540];
  const C: [number, number] = [452, 260];

  if (outlineP > 0.75) {
    ctx.save();
    ctx.globalAlpha = clamp01((outlineP - 0.75) / 0.25) * 0.12;
    ctx.fillStyle = '#FF7A00';
    ctx.beginPath();
    ctx.moveTo(A[0], A[1]);
    ctx.lineTo(B[0], B[1]);
    ctx.lineTo(C[0], C[1]);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (rightAngleP > 0) {
    ctx.save();
    const sq = 38;
    ctx.globalAlpha = rightAngleP;
    ctx.fillStyle = 'rgba(255, 122, 0, 0.26)';
    ctx.fillRect(B[0] - sq, B[1] - sq, sq, sq);
    ctx.strokeStyle = '#FFB15E';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(B[0] - sq, B[1]);
    ctx.lineTo(B[0] - sq, B[1] - sq);
    ctx.lineTo(B[0], B[1] - sq);
    ctx.stroke();

    ctx.fillStyle = '#FFB15E';
    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('90°', B[0] - sq - 10, B[1] - 8);
    ctx.restore();
  }

  ctx.save();
  ctx.strokeStyle = '#FF7A00';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  drawPartialPolyline(ctx, [A, B, C], outlineP, true);
  ctx.restore();

  if (labelsP > 0) {
    ctx.save();
    ctx.globalAlpha = labelsP;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('a', (A[0] + B[0]) * 0.5, B[1] + 32);
    ctx.fillText('b', B[0] + 30, (B[1] + C[1]) * 0.5);
    ctx.fillStyle = '#FFB15E';
    ctx.fillText('c', (A[0] + C[0]) * 0.5 - 26, (A[1] + C[1]) * 0.5 - 22);
    ctx.restore();
  }
}

function drawCoordinateDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  cProg: number,
) {
  const axesP = stepProgress(cProg, concept.animationSequence, 'axes');
  const gridP = stepProgress(cProg, concept.animationSequence, 'grid');
  const pointsP = stepProgress(cProg, concept.animationSequence, 'points');
  const lineP = stepProgress(cProg, concept.animationSequence, 'line');
  const labelsP = stepProgress(cProg, concept.animationSequence, 'labels');

  const ox = 304;
  const oy = 416;
  const unit = 54;
  const xMin = ox - 3.5 * unit;
  const xMax = ox + 3.5 * unit;
  const yMin = oy - 3.2 * unit;
  const yMax = oy + 3.0 * unit;

  if (gridP > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 2;
    ctx.globalAlpha = gridP;
    for (let gx = -3; gx <= 3; gx++) {
      if (gx === 0) continue;
      const px = ox + gx * unit;
      ctx.beginPath();
      ctx.moveTo(px, yMin);
      ctx.lineTo(px, yMin + (yMax - yMin) * gridP);
      ctx.stroke();
    }
    for (let gy = -2; gy <= 3; gy++) {
      if (gy === 0) continue;
      const py = oy - gy * unit;
      ctx.beginPath();
      ctx.moveTo(xMin, py);
      ctx.lineTo(xMin + (xMax - xMin) * gridP, py);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (axesP > 0) {
    ctx.save();
    ctx.strokeStyle = '#FFF8F0';
    ctx.fillStyle = '#FFF8F0';
    ctx.lineWidth = 3.5;
    const xEnd = xMin + (xMax - xMin) * axesP;
    const yEnd = yMax - (yMax - yMin) * axesP;
    ctx.beginPath();
    ctx.moveTo(xMin, oy);
    ctx.lineTo(xEnd, oy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ox, yMax);
    ctx.lineTo(ox, yEnd);
    ctx.stroke();

    if (axesP > 0.85) {
      ctx.globalAlpha = clamp01((axesP - 0.85) / 0.15);
      ctx.beginPath();
      ctx.moveTo(xMax + 8, oy);
      ctx.lineTo(xMax - 4, oy - 6);
      ctx.lineTo(xMax - 4, oy + 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ox, yMin - 8);
      ctx.lineTo(ox - 6, yMin + 4);
      ctx.lineTo(ox + 6, yMin + 4);
      ctx.closePath();
      ctx.fill();

      ctx.font = '800 22px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('X', xMax + 14, oy);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText('Y', ox, yMin - 12);
    }
    ctx.restore();
  }

  const lStart: [number, number] = [ox + -3.0 * unit, oy - -2.0 * unit];
  const lEnd: [number, number] = [ox + 2.2 * unit, oy - 3.2 * unit];
  if (lineP > 0) {
    ctx.save();
    ctx.strokeStyle = '#FF7A00';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    drawPartialPolyline(ctx, [lStart, lEnd], lineP, false);
    ctx.restore();
  }

  const coords: ReadonlyArray<{
    x: number;
    y: number;
    text: string;
    dx: number;
    dy: number;
  }> = [
    { x: -2, y: -1, text: '(−2, −1)', dx: 0, dy: 28 },
    { x: 0, y: 1, text: '(0, 1)', dx: 50, dy: 14 },
    { x: 2, y: 3, text: '(2, 3)', dx: -52, dy: -22 },
  ];

  if (pointsP > 0) {
    ctx.save();
    coords.forEach((pt, idx) => {
      const localP = clamp01((pointsP - idx * 0.22) / 0.45);
      if (localP <= 0) return;
      const px = ox + pt.x * unit;
      const py = oy - pt.y * unit;
      ctx.globalAlpha = localP;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FF7A00';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, py, 9 * localP, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (labelsP > 0) {
        ctx.globalAlpha = labelsP;
        ctx.fillStyle = '#FFF8F0';
        ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pt.text, px + pt.dx, py + pt.dy);
      }
    });
    ctx.restore();
  }
}

function drawFibonacciDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  cProg: number,
) {
  const seqP = stepProgress(cProg, concept.animationSequence, 'sequence');
  const sqP = stepProgress(cProg, concept.animationSequence, 'squares');
  const spiralP = stepProgress(cProg, concept.animationSequence, 'spiral');

  const terms = ['1', '1', '2', '3', '5', '8', '13', '...'];
  if (seqP > 0) {
    ctx.save();
    ctx.font = '800 26px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startX = 122;
    const stepX = 52;
    for (let i = 0; i < terms.length; i++) {
      const tp = clamp01((seqP - i * 0.09) / 0.28);
      if (tp <= 0) continue;
      ctx.globalAlpha = tp;
      const bx = startX + i * stepX;
      const by = 224;
      ctx.fillStyle = i % 2 === 0 ? '#242424' : '#1E1E1E';
      ctx.strokeStyle = '#FFB15E';
      ctx.lineWidth = 2.5;
      drawRoundedRect(ctx, bx - 22, by - 22, 44, 44, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = i >= 4 ? '#FFB15E' : '#FFFFFF';
      ctx.fillText(terms[i], bx, by + 1);
    }
    ctx.restore();
  }

  const u = 26;
  const originX = 135;
  const originY = 308;
  const exactSquares = [
    { x: 9, y: 5, s: 1, label: '1', cx: 9, cy: 6, a0: -Math.PI / 2, a1: 0 },
    { x: 8, y: 5, s: 1, label: '1', cx: 9, cy: 6, a0: Math.PI, a1: Math.PI * 1.5 },
    { x: 8, y: 6, s: 2, label: '2', cx: 10, cy: 6, a0: Math.PI / 2, a1: Math.PI },
    { x: 10, y: 5, s: 3, label: '3', cx: 10, cy: 5, a0: 0, a1: Math.PI / 2 },
    { x: 8, y: 0, s: 5, label: '5', cx: 8, cy: 5, a0: -Math.PI / 2, a1: 0 },
    { x: 0, y: 0, s: 8, label: '8', cx: 8, cy: 8, a0: Math.PI, a1: Math.PI * 1.5 },
  ];

  if (sqP > 0) {
    ctx.save();
    exactSquares.forEach((sq, idx) => {
      const localP = clamp01((sqP - idx * 0.12) / 0.35);
      if (localP <= 0) return;
      ctx.globalAlpha = localP;
      const rx = originX + sq.x * u;
      const ry = originY + sq.y * u;
      const rw = sq.s * u;
      ctx.fillStyle = idx % 2 === 0 ? '#262422' : '#1E1E1E';
      ctx.strokeStyle = '#FFB15E';
      ctx.lineWidth = 3;
      ctx.fillRect(rx, ry, rw, rw);
      ctx.strokeRect(rx, ry, rw, rw);

      if (sq.s >= 2) {
        ctx.fillStyle = '#FFF8F0';
        ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sq.label, rx + rw * 0.5, ry + rw * 0.5);
      }
    });
    ctx.restore();
  }

  if (spiralP > 0) {
    ctx.save();
    ctx.strokeStyle = '#FF7A00';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const count = exactSquares.length;
    const scaled = spiralP * count;
    for (let i = 0; i < count; i++) {
      const segP = clamp01(scaled - i);
      if (segP <= 0) break;
      const sq = exactSquares[i];
      ctx.beginPath();
      ctx.arc(
        originX + sq.cx * u,
        originY + sq.cy * u,
        sq.s * u,
        sq.a0,
        sq.a0 + (sq.a1 - sq.a0) * segP,
      );
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawTrigonometryDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  cProg: number,
) {
  const circleP = stepProgress(cProg, concept.animationSequence, 'circle');
  const radiusP = stepProgress(cProg, concept.animationSequence, 'radius');
  const angleP = stepProgress(cProg, concept.animationSequence, 'angle');
  const projP = stepProgress(cProg, concept.animationSequence, 'projections');
  const labelsP = stepProgress(cProg, concept.animationSequence, 'labels');

  const cx = 296;
  const cy = 412;
  const r = 148;
  const theta = (40 * Math.PI) / 180;
  const px = cx + Math.cos(theta) * r;
  const py = cy - Math.sin(theta) * r;

  if (circleP > 0) {
    ctx.save();
    ctx.globalAlpha = circleP;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - r - 28, cy);
    ctx.lineTo(cx + r + 28, cy);
    ctx.moveTo(cx, cy - r - 28);
    ctx.lineTo(cx, cy + r + 28);
    ctx.stroke();

    ctx.strokeStyle = '#FF7A00';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2 * circleP);
    ctx.stroke();
    ctx.restore();
  }

  if (angleP > 0) {
    ctx.save();
    ctx.globalAlpha = angleP;
    ctx.fillStyle = 'rgba(255, 122, 0, 0.22)';
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, 46, 0, -theta * angleP, true);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#FFB15E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, -theta * angleP, true);
    ctx.stroke();
    ctx.restore();
  }

  if (projP > 0) {
    ctx.save();
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FFFFFF';
    drawPartialPolyline(
      ctx,
      [
        [cx, cy],
        [px, cy],
      ],
      projP,
      false,
    );
    ctx.strokeStyle = '#FF7A00';
    drawPartialPolyline(
      ctx,
      [
        [px, cy],
        [px, py],
      ],
      projP,
      false,
    );
    if (projP > 0.85) {
      ctx.globalAlpha = clamp01((projP - 0.85) / 0.15);
      ctx.strokeStyle = '#FFB15E';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px - 16, cy - 16, 16, 16);
    }
    ctx.restore();
  }

  if (radiusP > 0) {
    ctx.save();
    ctx.strokeStyle = '#FFB15E';
    ctx.lineWidth = 5.5;
    ctx.lineCap = 'round';
    drawPartialPolyline(
      ctx,
      [
        [cx, cy],
        [px, py],
      ],
      radiusP,
      false,
    );
    if (radiusP > 0.8) {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#FF7A00';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(px, py, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  if (labelsP > 0) {
    ctx.save();
    ctx.globalAlpha = labelsP;
    ctx.font = '800 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#FFB15E';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('θ', cx + 54, cy - 22);
    ctx.fillText('r = 1', (cx + px) * 0.5 - 38, (cy + py) * 0.5 - 22);
    ctx.fillText('sin θ', px + 14, (cy + py) * 0.5);
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText('cos θ', (cx + px) * 0.5, cy + 26);
    ctx.restore();
  }
}

function drawAlgebraDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  cProg: number,
) {
  const rows = [
    { id: 'step1', eq: '2x + 4 = 10', note: 'Initial equation', highlight: false },
    {
      id: 'step2',
      eq: '2x + 4 − 4 = 10 − 4',
      note: 'Subtract 4 from both sides',
      highlight: false,
    },
    { id: 'step3', eq: '2x = 6', note: 'Simplify both sides', highlight: false },
    {
      id: 'step4',
      eq: 'x = 3',
      note: 'Divide both sides by 2',
      highlight: true,
    },
  ];

  ctx.save();
  rows.forEach((row, idx) => {
    const p = stepProgress(cProg, concept.animationSequence, row.id);
    if (p <= 0) return;
    const rx = 68;
    const ry = 212 + idx * 96;
    const rw = 472;
    const rh = 78;
    const slideY = (1 - p) * 14;

    ctx.globalAlpha = p;
    ctx.fillStyle = row.highlight ? '#2B2118' : '#222222';
    ctx.strokeStyle = row.highlight ? '#FF7A00' : 'rgba(255, 177, 94, 0.55)';
    ctx.lineWidth = row.highlight ? 3.5 : 2;
    drawRoundedRect(ctx, rx, ry + slideY, rw, rh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = row.highlight ? '#FFB15E' : '#FFFFFF';
    ctx.font = '800 28px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(row.eq, rx + 22, ry + slideY + 30);

    ctx.fillStyle = '#D6CFC7';
    ctx.font = '600 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(row.note, rx + 22, ry + slideY + 58);
  });
  ctx.restore();
}

export function drawConceptDiagram(
  ctx: CanvasRenderingContext2D,
  concept: NoticeConcept,
  constructionProgress: number,
) {
  switch (concept.id) {
    case 'pythagoras':
      drawPythagorasDiagram(ctx, concept, constructionProgress);
      break;
    case 'coordinate':
      drawCoordinateDiagram(ctx, concept, constructionProgress);
      break;
    case 'fibonacci':
      drawFibonacciDiagram(ctx, concept, constructionProgress);
      break;
    case 'trigonometry':
      drawTrigonometryDiagram(ctx, concept, constructionProgress);
      break;
    case 'algebra':
      drawAlgebraDiagram(ctx, concept, constructionProgress);
      break;
  }
}

export function resolveStageAtTime(
  concept: NoticeConcept,
  elapsed: number,
): { stage: NoticeStage; progress: number; totalDuration: number } {
  const d = concept.stageDurations;
  const totalDuration =
    d.introduction + d.construction + d.explanation + d.display + d.transition;

  let t = elapsed;
  if (t < d.introduction) {
    return { stage: 'INTRODUCTION', progress: t / d.introduction, totalDuration };
  }
  t -= d.introduction;
  if (t < d.construction) {
    return { stage: 'CONSTRUCTION', progress: t / d.construction, totalDuration };
  }
  t -= d.construction;
  if (t < d.explanation) {
    return { stage: 'EXPLANATION', progress: t / d.explanation, totalDuration };
  }
  t -= d.explanation;
  if (t < d.display) {
    return { stage: 'DISPLAY', progress: t / d.display, totalDuration };
  }
  t -= d.display;
  return {
    stage: 'TRANSITION',
    progress: clamp01(t / d.transition),
    totalDuration,
  };
}
