/**
 * EducationalBoard (Level 2 — Premium Mathematical Educational Board)
 *
 * A 4-layer precision-machined 3D mathematical instrument mounted on the rear
 * classroom wall at [0, 1.6, -5.02]:
 *   Layer 1: Thick outer architectural frame with beveled edges (ExtrudeGeometry)
 *   Layer 2: Secondary geometric frame with instanced Fibonacci/harmonic subdivisions
 *   Layer 3: Thin orange mathematical border with engraved numerical ruler markings
 *   Layer 4: Recessed inner display surface (2048x1024) with crisp "LEARN WITH SASHA"
 *            surrounded by algebra, coordinate graphs, geometry, pi, and sequences
 *
 * No particle effects; strictly preserves Sasha and all other classroom objects.
 */
import * as THREE from 'three';
import { CLASSROOM_LAYOUT } from './classroomLayout';
import {
  MATH_CONCEPTS,
  clamp01,
  drawConceptDiagram,
  drawRoundedRect,
  easeInOutCubic,
  easeOutCubic,
  fitMonospaceText,
  resolveStageAtTime,
  type NoticeBoardState,
  type NoticeConcept,
  type NoticeControlAction,
  type NoticeStage,
} from './mathConcepts';

export interface EducationalBoardHandle {
  group: THREE.Group;
  controlHitTargets: THREE.Mesh[];
  update: (dt: number, reducedMotion: boolean) => void;
  selectConcept: (index: number) => void;
  setHoveredControl: (actionId: string | null) => void;
  next: () => void;
  prev: () => void;
  setPaused: (paused: boolean) => void;
  togglePause: () => void;
  getState: () => NoticeBoardState;
  subscribe: (listener: (state: NoticeBoardState) => void) => () => void;
  dispose: () => void;
}

/** Creates a rectangular frame shape with an inner rectangular cutout. */
function makeFrameShape(outerW: number, outerH: number, innerW: number, innerH: number) {
  const shape = new THREE.Shape();
  const ow = outerW * 0.5;
  const oh = outerH * 0.5;
  shape.moveTo(-ow, -oh);
  shape.lineTo(ow, -oh);
  shape.lineTo(ow, oh);
  shape.lineTo(-ow, oh);
  shape.closePath();

  const hole = new THREE.Path();
  const iw = innerW * 0.5;
  const ih = innerH * 0.5;
  hole.moveTo(-iw, -ih);
  hole.lineTo(iw, -ih);
  hole.lineTo(iw, ih);
  hole.lineTo(-iw, ih);
  hole.closePath();
  shape.holes.push(hole);
  return shape;
}

/** Layer 3: Precision engraved horizontal numerical scale texture (-2π .. 2π). */
function createHorizontalRulerTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#E86500';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const ticks = 32;
    const labels = ['-2π', '-3π/2', '-π', '-π/2', '0', 'π/2', 'π', '3π/2', '2π'];
    for (let i = 0; i <= ticks; i++) {
      const x = 36 + (i / ticks) * (w - 72);
      const isMajor = i % 4 === 0;
      const tickLen = isMajor ? 18 : i % 2 === 0 ? 11 : 6;
      ctx.lineWidth = isMajor ? 2.5 : 1.5;

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, tickLen);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.lineTo(x, h - tickLen);
      ctx.stroke();

      if (isMajor) {
        ctx.fillText(labels[i / 4] ?? '', x, h * 0.52);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Layer 3: Precision engraved vertical Fibonacci scale texture (0..21). */
function createVerticalRulerTexture(): THREE.CanvasTexture {
  const w = 64;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = '#E86500';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 2, w - 4, h - 4);

    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 16px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const ticks = 16;
    const fibLabels = ['21', '13', '8', '5', '3', '2', '1', '1', '0'];
    for (let i = 0; i <= ticks; i++) {
      const y = 28 + (i / ticks) * (h - 56);
      const isMajor = i % 2 === 0;
      const tickLen = isMajor ? 14 : 7;
      ctx.lineWidth = isMajor ? 2.2 : 1.3;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(tickLen, y);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(w, y);
      ctx.lineTo(w - tickLen, y);
      ctx.stroke();

      if (isMajor) {
        ctx.fillText(fibLabels[i / 2] ?? '', w * 0.5, y);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Layer 4: High-resolution 3200x1550 (matching 6.44x3.12 3D plane, 2.064:1) static slate base. */
function createBaseSlateCanvas(): HTMLCanvasElement {
  const texW = 3200;
  const texH = 1550;
  const w = 2176;
  const h = 1054;
  const canvas = document.createElement('canvas');
  canvas.width = texW;
  canvas.height = texH;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(texW / w, texH / h);

    // Deep matte charcoal-black slate (#18191B) with subtle chalk vignette
    ctx.fillStyle = '#18191B';
    ctx.fillRect(0, 0, w, h);

    const slateGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      w * 0.12,
      w * 0.5,
      h * 0.5,
      w * 0.65,
    );
    slateGrad.addColorStop(0, 'rgba(34, 36, 40, 0.42)');
    slateGrad.addColorStop(0.65, 'rgba(24, 25, 27, 0.15)');
    slateGrad.addColorStop(1, 'rgba(15, 16, 18, 0.52)');
    ctx.fillStyle = slateGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle chalkboard grain variation
    for (let y = 0; y < h; y += 6) {
      const a = 0.012 + Math.abs(Math.sin(y * 0.09)) * 0.014;
      ctx.fillStyle = `rgba(255, 248, 240, ${a})`;
      ctx.fillRect(0, y, w, 2);
    }

    // Fine millimeter mathematical graph grid
    ctx.strokeStyle = 'rgba(255, 248, 240, 0.045)';
    ctx.lineWidth = 1.2;
    for (let x = 0; x <= w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Major geometric subdivision lines
    ctx.strokeStyle = 'rgba(255, 248, 240, 0.09)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y <= h; y += 128) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Outer architectural drafting frame & corner registration ticks
    const pad = 40;
    ctx.strokeStyle = 'rgba(255, 177, 94, 0.34)';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    ctx.strokeStyle = '#FF7A00';
    ctx.lineWidth = 3.5;
    for (const [cx, cy, sx, sy] of [
      [pad, pad, 1, 1],
      [w - pad, pad, -1, 1],
      [pad, h - pad, 1, -1],
      [w - pad, h - pad, -1, -1],
    ]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + sy * 28);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + sx * 28, cy);
      ctx.stroke();
    }

    // Upper-Center Header above Sasha's head (x = 744..1432, y = 52..236)
    ctx.fillStyle = 'rgba(20, 21, 24, 0.86)';
    ctx.strokeStyle = 'rgba(255, 177, 94, 0.45)';
    ctx.lineWidth = 2.5;
    drawRoundedRect(ctx, 748, 52, 680, 178, 16);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFF8F0';
    ctx.font = '800 32px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillText('LEARN WITH', w * 0.5, 92);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 72px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillText('SASHA', w * 0.5, 152);

    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(w * 0.5 - 180, 194, 360, 4);

    ctx.fillStyle = '#FFB15E';
    ctx.font = '700 17px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('ALGEBRA · GEOMETRY · TRIGONOMETRY · CALCULUS', w * 0.5, 214);

    // Preserved foundational equations in the lower-left footer (clear of animated diagram & Sasha)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = 'rgba(255, 177, 94, 0.28)';
    ctx.lineWidth = 1.8;
    drawRoundedRect(ctx, 64, 756, 636, 236, 12);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FFB15E';
    ctx.font = '700 17px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('CORE MATHEMATICAL IDENTITIES', 90, 792);

    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(90, 808, 160, 3);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('E = mc²      π ≈ 3.14159265      φ ≈ 1.61803', 90, 842);

    ctx.fillStyle = '#FFF8F0';
    ctx.font = '600 21px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText("f'(x) = lim(h→0) [f(x+h) − f(x)] / h", 90, 898);
    ctx.fillText('∫ xⁿ dx = xⁿ⁺¹ / (n + 1) + C   (n ≠ −1)', 90, 946);
  }

  return canvas;
}

interface MainBoardControlRect {
  action: NoticeControlAction;
  x: number;
  y: number;
  w: number;
  h: number;
  shortLabel: string;
}

// Placed strictly in the unobstructed right wing (x = 1474..2108, y = 860..994)
const MAIN_BOARD_CONTROLS: readonly MainBoardControlRect[] = [
  ...MATH_CONCEPTS.slice(0, 3).map((c, idx) => ({
    action: {
      id: `concept-${c.id}`,
      type: 'select' as const,
      index: idx,
      label: c.shortTitle,
    },
    x: 1474 + idx * 214,
    y: 862,
    w: 204,
    h: 54,
    shortLabel: `${c.indexLabel} ${c.shortTitle}`,
  })),
  ...MATH_CONCEPTS.slice(3, 5).map((c, idx) => ({
    action: {
      id: `concept-${c.id}`,
      type: 'select' as const,
      index: idx + 3,
      label: c.shortTitle,
    },
    x: 1474 + idx * 214,
    y: 932,
    w: 204,
    h: 54,
    shortLabel: `${c.indexLabel} ${c.shortTitle}`,
  })),
  {
    action: { id: 'prev', type: 'prev', label: 'Previous concept' },
    x: 1902,
    y: 932,
    w: 56,
    h: 54,
    shortLabel: '‹',
  },
  {
    action: { id: 'togglePause', type: 'togglePause', label: 'Pause or play animation' },
    x: 1968,
    y: 932,
    w: 76,
    h: 54,
    shortLabel: 'PAUSE',
  },
  {
    action: { id: 'next', type: 'next', label: 'Next concept' },
    x: 2054,
    y: 932,
    w: 54,
    h: 54,
    shortLabel: '›',
  },
];

function renderMainBoardFrame(
  ctx: CanvasRenderingContext2D,
  baseCanvas: HTMLCanvasElement,
  concept: NoticeConcept,
  conceptIndex: number,
  totalConcepts: number,
  stage: NoticeStage,
  stageProgress: number,
  paused: boolean,
  hoveredControlId: string | null,
) {
  const texW = ctx.canvas.width;
  const texH = ctx.canvas.height;
  const w = 2176;
  const h = 1054;

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(baseCanvas, 0, 0, texW, texH);
  ctx.scale(texW / w, texH / h);

  let cardAlpha = 1;
  let slideOffset = 0;
  let constructionProgress = 1;
  let explanationAlpha = 1;

  if (stage === 'INTRODUCTION') {
    const e = easeOutCubic(stageProgress);
    cardAlpha = e;
    slideOffset = (1 - e) * 18;
    constructionProgress = 0;
    explanationAlpha = 0;
  } else if (stage === 'CONSTRUCTION') {
    cardAlpha = 1;
    constructionProgress = clamp01(stageProgress);
    explanationAlpha = clamp01((stageProgress - 0.7) / 0.3);
  } else if (stage === 'EXPLANATION') {
    cardAlpha = 1;
    constructionProgress = 1;
    explanationAlpha = easeOutCubic(stageProgress);
  } else if (stage === 'DISPLAY') {
    cardAlpha = 1;
    constructionProgress = 1;
    explanationAlpha = 1;
  } else {
    const e = easeInOutCubic(stageProgress);
    cardAlpha = 1 - e;
    if (concept.transitionBehaviour === 'crossfade-slide') slideOffset = -e * 20;
    else if (concept.transitionBehaviour === 'radial-dissolve') slideOffset = e * 8;
    constructionProgress = 1;
    explanationAlpha = 1 - e;
  }

  // ── LEFT WING: Animated Mathematical Diagram Container [64..700, 64..724] ──
  ctx.fillStyle = 'rgba(26, 28, 32, 0.88)';
  ctx.strokeStyle = 'rgba(255, 177, 94, 0.55)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 64, 64, 636, 660, 16);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  drawRoundedRect(ctx, 64, 64, 636, 660, 16);
  ctx.clip();
  ctx.globalAlpha = clamp01(cardAlpha);
  ctx.translate(0, slideOffset);

  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(64, 64, 636, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(concept.title, 88, 91);

  ctx.textAlign = 'right';
  ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText(
    `${String(conceptIndex + 1).padStart(2, '0')} / ${String(totalConcepts).padStart(2, '0')}`,
    676,
    91,
  );

  // Diagram scaled proportionally (1.14x) and centered inside left wing [80..684, 132..704]
  ctx.save();
  ctx.beginPath();
  ctx.rect(80, 132, 604, 572);
  ctx.clip();
  ctx.translate(34, -44);
  ctx.scale(1.14, 1.14);
  drawConceptDiagram(ctx, concept, constructionProgress);
  ctx.restore();
  ctx.restore();

  // ── RIGHT WING: Formula Card, Step Progress, Annotation & Controls ──────
  ctx.fillStyle = 'rgba(26, 28, 32, 0.88)';
  ctx.strokeStyle = 'rgba(255, 177, 94, 0.55)';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 1474, 64, 636, 764, 16);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  drawRoundedRect(ctx, 1474, 64, 636, 764, 16);
  ctx.clip();
  ctx.globalAlpha = clamp01(cardAlpha * Math.max(0.55, explanationAlpha));
  ctx.translate(0, slideOffset);

  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(1474, 64, 636, 54);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 22px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`INTERACTIVE CONCEPT · ${stage}`, 1498, 91);

  // Key Relationship Box
  ctx.fillStyle = '#23252A';
  ctx.strokeStyle = '#FF7A00';
  ctx.lineWidth = 2.5;
  drawRoundedRect(ctx, 1502, 148, 580, 270, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFB15E';
  ctx.font = '700 19px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('KEY RELATIONSHIP', 1532, 186);

  ctx.fillStyle = '#FFFFFF';
  fitMonospaceText(
    ctx,
    concept.formula,
    1532,
    272,
    520,
    800,
    concept.formula.length > 16 ? 38 : 50,
    24,
  );

  ctx.fillStyle = '#FF7A00';
  fitMonospaceText(ctx, concept.secondaryFormula, 1532, 356, 520, 700, 26, 17);

  // Active Step & Progress Bar
  const activeStep =
    concept.animationSequence.find(
      (s) => constructionProgress >= s.start && constructionProgress <= s.end,
    ) ?? concept.animationSequence[concept.animationSequence.length - 1];

  ctx.fillStyle = '#FFF8F0';
  fitMonospaceText(
    ctx,
    stage === 'DISPLAY' ? 'Concept complete · Select any topic below' : activeStep.label,
    1502,
    468,
    580,
    700,
    22,
    16,
  );

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  drawRoundedRect(ctx, 1502, 502, 580, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#FF7A00';
  drawRoundedRect(ctx, 1502, 502, Math.max(12, 580 * constructionProgress), 12, 6);
  ctx.fill();

  // Explanatory Annotation
  ctx.fillStyle = '#23252A';
  ctx.fillRect(1502, 558, 580, 120);
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(1502, 558, 8, 120);
  ctx.fillStyle = '#FFF8F0';
  fitMonospaceText(ctx, concept.annotation, 1530, 618, 530, 600, 21, 15);

  // Preserved Trigonometric / Quadratic hint
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('x = (−b ± √(b² − 4ac)) / 2a   ·   sin²θ + cos²θ = 1', 1502, 742);

  ctx.restore();

  // Wipe-grid transition overlay inside right & left wings
  if (stage === 'TRANSITION' && concept.transitionBehaviour === 'wipe-grid') {
    const e = easeInOutCubic(stageProgress);
    ctx.fillStyle = `rgba(24, 25, 27, ${e * 0.85})`;
    ctx.fillRect(64, 64, 636 * e, 660);
    ctx.fillRect(1474, 64, 636 * e, 764);
  }

  // Interactive Concept Controls (right wing bottom, clear of Sasha)
  for (const ctrl of MAIN_BOARD_CONTROLS) {
    const isActive = ctrl.action.type === 'select' && ctrl.action.index === conceptIndex;
    const isHovered = hoveredControlId === ctrl.action.id;
    const isPlayPause = ctrl.action.type === 'togglePause';

    ctx.fillStyle = isActive
      ? '#FF7A00'
      : isHovered
        ? '#36291F'
        : isPlayPause
          ? '#E86500'
          : '#222429';
    ctx.strokeStyle = isActive || isHovered ? '#FFB15E' : 'rgba(255, 177, 94, 0.5)';
    ctx.lineWidth = isActive || isHovered ? 2.5 : 1.5;
    drawRoundedRect(ctx, ctrl.x, ctrl.y, ctrl.w, ctrl.h, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isActive || isPlayPause ? '#FFFFFF' : '#FFF8F0';
    ctx.font =
      ctrl.action.type === 'prev' || ctrl.action.type === 'next'
        ? '800 26px ui-monospace, SFMono-Regular, Menlo, monospace'
        : '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const label = isPlayPause ? (paused ? 'PLAY' : 'PAUSE') : ctrl.shortLabel;
    ctx.fillText(label, ctrl.x + ctrl.w * 0.5, ctrl.y + ctrl.h * 0.5 + 1, ctrl.w - 16);
  }

  ctx.restore();
}

export function createEducationalBoard(): EducationalBoardHandle {
  const group = new THREE.Group();
  // Mounted prominently, centered horizontally, and clear of the ±3.55m oak beams
  group.position.set(
    CLASSROOM_LAYOUT.boards.main.x,
    CLASSROOM_LAYOUT.boards.main.y,
    CLASSROOM_LAYOUT.boards.main.z,
  );
  group.scale.setScalar(0.92);

  const disposables: Array<{ dispose: () => void }> = [];

  // Shared PBR Materials (calibrated satin-matte frames & controlled orange metals)
  const outerWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.44,
    metalness: 0.05,
    envMapIntensity: 0.65,
  });
  const warmMat = new THREE.MeshStandardMaterial({
    color: 0xfff8f0,
    roughness: 0.64,
    metalness: 0.03,
    envMapIntensity: 0.55,
  });
  const deepOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.32,
    metalness: 0.48,
  });
  const primaryOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.34,
    metalness: 0.36,
  });
  const highlightOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xffb15e,
    roughness: 0.38,
    metalness: 0.28,
  });
  const innerRevealMat = new THREE.MeshStandardMaterial({
    color: 0x121212,
    roughness: 0.88,
    metalness: 0.05,
    envMapIntensity: 0.15,
  });
  disposables.push(
    outerWhiteMat,
    warmMat,
    deepOrangeMat,
    primaryOrangeMat,
    highlightOrangeMat,
    innerRevealMat,
  );

  // ── LAYER 1: Thick Outer Architectural Frame with Beveled Edges ──────────
  const l1OuterW = 7.28;
  const l1OuterH = 3.96;
  const l1InnerW = 6.8;
  const l1InnerH = 3.48;
  const l1Shape = makeFrameShape(l1OuterW, l1OuterH, l1InnerW, l1InnerH);
  const l1Geo = new THREE.ExtrudeGeometry(l1Shape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 2,
  });
  const layer1 = new THREE.Mesh(l1Geo, outerWhiteMat);
  layer1.position.z = -0.02;
  layer1.castShadow = true;
  layer1.receiveShadow = true;
  group.add(layer1);
  disposables.push(l1Geo);

  // ── LAYER 2: Secondary Geometric Frame with Mathematical Subdivisions ────
  const l2OuterW = 6.86;
  const l2OuterH = 3.54;
  const l2InnerW = 6.6;
  const l2InnerH = 3.28;
  const l2Shape = makeFrameShape(l2OuterW, l2OuterH, l2InnerW, l2InnerH);
  const l2Geo = new THREE.ExtrudeGeometry(l2Shape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  const layer2 = new THREE.Mesh(l2Geo, deepOrangeMat);
  layer2.position.z = -0.04;
  layer2.castShadow = true;
  layer2.receiveShadow = true;
  group.add(layer2);
  disposables.push(l2Geo);

  // Precision-machined geometric subdivisions along Layer 2 (InstancedMesh)
  // Horizontal harmonic spacing (16 subdivisions top & bottom) + vertical (8 left & right)
  const ribGeo = new THREE.BoxGeometry(0.035, 0.12, 0.04);
  const hCount = 17;
  const vCount = 9;
  const totalRibs = hCount * 2 + vCount * 2;
  const ribInstanced = new THREE.InstancedMesh(ribGeo, highlightOrangeMat, totalRibs);
  const dummy = new THREE.Object3D();
  let idx = 0;

  for (let i = 0; i < hCount; i++) {
    const x = -3.08 + (i / (hCount - 1)) * 6.16;
    const isMajor = i % 4 === 0;
    const sy = isMajor ? 1.35 : 0.85;
    for (const ySign of [-1, 1]) {
      dummy.position.set(x, ySign * 1.705, 0.045);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(isMajor ? 1.4 : 1.0, sy, 1.0);
      dummy.updateMatrix();
      ribInstanced.setMatrixAt(idx++, dummy.matrix);
    }
  }
  for (let i = 0; i < vCount; i++) {
    const y = -1.46 + (i / (vCount - 1)) * 2.92;
    const isMajor = i % 2 === 0;
    const sy = isMajor ? 1.3 : 0.85;
    for (const xSign of [-1, 1]) {
      dummy.position.set(xSign * 3.365, y, 0.045);
      dummy.rotation.set(0, 0, Math.PI * 0.5);
      dummy.scale.set(isMajor ? 1.3 : 1.0, sy, 1.0);
      dummy.updateMatrix();
      ribInstanced.setMatrixAt(idx++, dummy.matrix);
    }
  }
  ribInstanced.instanceMatrix.needsUpdate = true;
  ribInstanced.castShadow = true;
  ribInstanced.receiveShadow = true;
  group.add(ribInstanced);
  disposables.push(ribGeo);

  // ── LAYER 3: Thin Orange Mathematical Border with Numerical Markings ───────
  const hRulerTex = createHorizontalRulerTexture();
  const vRulerTex = createVerticalRulerTexture();
  const hRulerMat = new THREE.MeshStandardMaterial({
    map: hRulerTex,
    roughness: 0.44,
    metalness: 0.12,
    envMapIntensity: 0.5,
  });
  const vRulerMat = new THREE.MeshStandardMaterial({
    map: vRulerTex,
    roughness: 0.44,
    metalness: 0.12,
    envMapIntensity: 0.5,
  });
  const l3OuterW = 6.64;
  const l3InnerW = 6.4;
  const l3InnerH = 3.08;

  const topStripGeo = new THREE.BoxGeometry(l3OuterW, 0.12, 0.035);
  const sideStripGeo = new THREE.BoxGeometry(0.12, l3InnerH, 0.035);
  const topStrip = new THREE.Mesh(topStripGeo, hRulerMat);
  topStrip.position.set(0, l3InnerH * 0.5 + 0.06, -0.045);
  topStrip.castShadow = true;
  topStrip.receiveShadow = true;
  const botStrip = new THREE.Mesh(topStripGeo, hRulerMat);
  botStrip.position.set(0, -l3InnerH * 0.5 - 0.06, -0.045);
  botStrip.castShadow = true;
  botStrip.receiveShadow = true;
  const leftStrip = new THREE.Mesh(sideStripGeo, vRulerMat);
  leftStrip.position.set(-l3InnerW * 0.5 - 0.06, 0, -0.045);
  leftStrip.castShadow = true;
  leftStrip.receiveShadow = true;
  const rightStrip = new THREE.Mesh(sideStripGeo, vRulerMat);
  rightStrip.position.set(l3InnerW * 0.5 + 0.06, 0, -0.045);
  rightStrip.castShadow = true;
  rightStrip.receiveShadow = true;

  // Recessed shadow-reveal perimeter trim bridging Layer 3 to Layer 4
  const revealShape = makeFrameShape(
    l3InnerW + 0.04,
    l3InnerH + 0.04,
    l3InnerW - 0.015,
    l3InnerH - 0.015,
  );
  const revealGeo = new THREE.ExtrudeGeometry(revealShape, {
    depth: 0.022,
    bevelEnabled: false,
  });
  const revealMesh = new THREE.Mesh(revealGeo, innerRevealMat);
  revealMesh.position.z = -0.072;
  revealMesh.receiveShadow = true;

  group.add(topStrip, botStrip, leftStrip, rightStrip, revealMesh);
  disposables.push(
    hRulerTex,
    vRulerTex,
    hRulerMat,
    vRulerMat,
    topStripGeo,
    sideStripGeo,
    revealGeo,
  );

  // ── LAYER 4: Recessed Inner Display Surface (Low-Glare Matte) ───────────
  const baseCanvas = createBaseSlateCanvas();
  const baseBumpTex = new THREE.CanvasTexture(baseCanvas);
  baseBumpTex.minFilter = THREE.LinearMipmapLinearFilter;
  baseBumpTex.generateMipmaps = true;

  const displayCanvas = document.createElement('canvas');
  displayCanvas.width = baseCanvas.width;
  displayCanvas.height = baseCanvas.height;
  const displayCtx = displayCanvas.getContext('2d');
  const displayTex = new THREE.CanvasTexture(displayCanvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  displayTex.minFilter = THREE.LinearMipmapLinearFilter;
  displayTex.magFilter = THREE.LinearFilter;
  displayTex.generateMipmaps = true;
  displayTex.anisotropy = 8;

  const displayW = l3InnerW + 0.04;
  const displayH = l3InnerH + 0.04;
  const displayGeo = new THREE.PlaneGeometry(displayW, displayH);
  const displayMat = new THREE.MeshStandardMaterial({
    map: displayTex,
    bumpMap: baseBumpTex,
    bumpScale: 0.0025,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.08,
  });
  const displayMesh = new THREE.Mesh(displayGeo, displayMat);
  displayMesh.position.z = -0.075;
  displayMesh.receiveShadow = true;

  // Invisible 3D raycast hit targets for interactive concept controls on the Main Board
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  disposables.push(hitMat);
  const controlHitTargets: THREE.Mesh[] = [];
  for (const ctrl of MAIN_BOARD_CONTROLS) {
    const w3d = (ctrl.w / 2176) * displayW;
    const h3d = (ctrl.h / 1054) * displayH;
    const x3d = ((ctrl.x + ctrl.w * 0.5) / 2176 - 0.5) * displayW;
    const y3d = (0.5 - (ctrl.y + ctrl.h * 0.5) / 1054) * displayH;
    const hitGeo = new THREE.PlaneGeometry(w3d, h3d);
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(x3d, y3d, -0.066);
    hitMesh.userData.noticeAction = ctrl.action;
    group.add(hitMesh);
    controlHitTargets.push(hitMesh);
    disposables.push(hitGeo);
  }

  // Subtle overhead warm-white wash aimed evenly at the matte blackboard surface
  const boardWash = new THREE.SpotLight(0xfff7ed, 0.58, 4.4, Math.PI * 0.36, 0.92, 1.5);
  boardWash.position.set(0, 1.92, 1.28);
  boardWash.target.position.set(0, -0.04, -0.075);
  group.add(boardWash, boardWash.target);

  // Rear wall-mount chassis connecting board flush to rear wall (z = -5.20)
  // Back face: -5.00 + (-0.14 - 0.06) = -5.20; front face: -5.08 (clear of displayMesh at -5.075)
  const mountGeo = new THREE.BoxGeometry(7.24, 3.92, 0.12);
  const mountMesh = new THREE.Mesh(mountGeo, outerWhiteMat);
  mountMesh.position.z = -0.14;
  mountMesh.castShadow = true;
  mountMesh.receiveShadow = true;

  group.add(displayMesh, mountMesh);
  disposables.push(baseBumpTex, displayTex, displayGeo, displayMat, mountGeo);

  // ── Detailed Corner Joints & Precision Hex-Bolt Hardware ─────────────────
  const bracketGeo = new THREE.BoxGeometry(0.36, 0.36, 0.19);
  const capGeo = new THREE.BoxGeometry(0.24, 0.24, 0.22);
  const boltGeo = new THREE.CylinderGeometry(0.028, 0.028, 0.04, 6);

  for (const cx of [-l1OuterW * 0.5 + 0.14, l1OuterW * 0.5 - 0.14]) {
    for (const cy of [-l1OuterH * 0.5 + 0.14, l1OuterH * 0.5 - 0.14]) {
      const bracket = new THREE.Mesh(bracketGeo, primaryOrangeMat);
      bracket.position.set(cx, cy, 0.035);
      bracket.castShadow = true;

      const cap = new THREE.Mesh(capGeo, deepOrangeMat);
      cap.position.set(cx, cy, 0.04);

      const bolt = new THREE.Mesh(boltGeo, outerWhiteMat);
      bolt.rotation.x = Math.PI * 0.5;
      bolt.position.set(cx, cy, 0.155);

      group.add(bracket, cap, bolt);
    }
  }
  disposables.push(bracketGeo, capGeo, boltGeo);

  // ── Two-Tier Precision Instrument Ledge / Stylus Tray ────────────────────
  const trayBaseGeo = new THREE.BoxGeometry(5.2, 0.06, 0.22);
  const trayLipGeo = new THREE.BoxGeometry(5.26, 0.035, 0.04);
  const trayEndGeo = new THREE.BoxGeometry(0.08, 0.09, 0.24);

  const trayBase = new THREE.Mesh(trayBaseGeo, warmMat);
  trayBase.position.set(0, -l1OuterH * 0.5 - 0.04, 0.11);
  trayBase.castShadow = true;
  trayBase.receiveShadow = true;

  const trayLip = new THREE.Mesh(trayLipGeo, primaryOrangeMat);
  trayLip.position.set(0, -l1OuterH * 0.5 - 0.02, 0.22);
  trayLip.castShadow = true;
  trayLip.receiveShadow = true;

  const leftEnd = new THREE.Mesh(trayEndGeo, deepOrangeMat);
  leftEnd.position.set(-2.62, -l1OuterH * 0.5 - 0.03, 0.11);
  leftEnd.castShadow = true;

  const rightEnd = new THREE.Mesh(trayEndGeo, deepOrangeMat);
  rightEnd.position.set(2.62, -l1OuterH * 0.5 - 0.03, 0.11);
  rightEnd.castShadow = true;

  // Two precision mathematical styluses resting on the instrument tray
  const stylusGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.28, 8);
  const stylus1 = new THREE.Mesh(stylusGeo, primaryOrangeMat);
  stylus1.rotation.z = Math.PI * 0.5;
  stylus1.position.set(-1.15, -l1OuterH * 0.5, 0.11);
  const stylus2 = new THREE.Mesh(stylusGeo, outerWhiteMat);
  stylus2.rotation.z = Math.PI * 0.5;
  stylus2.position.set(1.25, -l1OuterH * 0.5, 0.12);

  // Instanced vernier index pins along the Layer 1 outer instrument rim
  const vernierGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.024, 6);
  const vernierCount = 16;
  const vernierInstanced = new THREE.InstancedMesh(
    vernierGeo,
    highlightOrangeMat,
    vernierCount,
  );
  let vIdx = 0;
  for (let i = 0; i < 8; i++) {
    const x = -2.85 + (i / 7) * 5.7;
    for (const ySign of [-1, 1]) {
      dummy.position.set(x, ySign * (l1OuterH * 0.5 - 0.075), 0.125);
      dummy.rotation.set(Math.PI * 0.5, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      vernierInstanced.setMatrixAt(vIdx++, dummy.matrix);
    }
  }
  vernierInstanced.instanceMatrix.needsUpdate = true;

  // Instanced inner corner chamfer gussets at Layer 2/Layer 3 junction
  const chamferGeo = new THREE.BoxGeometry(0.11, 0.11, 0.025);
  const chamferInst = new THREE.InstancedMesh(chamferGeo, highlightOrangeMat, 4);
  let cIdx = 0;
  for (const cx of [-3.2, 3.2]) {
    for (const cy of [-1.54, 1.54]) {
      dummy.position.set(cx, cy, -0.025);
      dummy.rotation.set(0, 0, Math.PI * 0.25);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      chamferInst.setMatrixAt(cIdx++, dummy.matrix);
    }
  }
  chamferInst.instanceMatrix.needsUpdate = true;

  // Instanced golden-ratio outer bevel edge graduations along top & bottom
  const gradGeo = new THREE.BoxGeometry(0.018, 0.04, 0.018);
  const gradInst = new THREE.InstancedMesh(gradGeo, primaryOrangeMat, 24);
  let gIdx = 0;
  for (let i = 0; i < 12; i++) {
    const x = -3.1 + (i / 11) * 6.2;
    for (const ySign of [-1, 1]) {
      dummy.position.set(x, ySign * (l1OuterH * 0.5 - 0.015), 0.115);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, i % 3 === 0 ? 1.35 : 0.9, 1);
      dummy.updateMatrix();
      gradInst.setMatrixAt(gIdx++, dummy.matrix);
    }
  }
  gradInst.instanceMatrix.needsUpdate = true;

  group.add(
    trayBase,
    trayLip,
    leftEnd,
    rightEnd,
    stylus1,
    stylus2,
    vernierInstanced,
    chamferInst,
    gradInst,
  );
  disposables.push(
    trayBaseGeo,
    trayLipGeo,
    trayEndGeo,
    stylusGeo,
    vernierGeo,
    chamferGeo,
    gradGeo,
  );

  // Coordinated single-timeline animation controller (migrated from NoticeBoard)
  let conceptIndex = 0;
  let stageElapsed = 0;
  let paused = false;
  let hoveredControlId: string | null = null;
  let dirty = true;
  let paintAccumulator = 0;
  let lastStage: NoticeStage = 'INTRODUCTION';
  const listeners = new Set<(state: NoticeBoardState) => void>();

  const getState = (): NoticeBoardState => {
    const c = MATH_CONCEPTS[conceptIndex];
    return {
      index: conceptIndex,
      total: MATH_CONCEPTS.length,
      conceptId: c.id,
      title: c.title,
      shortTitle: c.shortTitle,
      stage: lastStage,
      paused,
    };
  };

  const emitState = () => {
    const snapshot = getState();
    listeners.forEach((fn) => fn(snapshot));
  };

  const drawCurrent = (reducedMotion: boolean) => {
    if (!displayCtx) return;
    const concept = MATH_CONCEPTS[conceptIndex];
    const resolved = reducedMotion
      ? { stage: 'DISPLAY' as NoticeStage, progress: 1 }
      : resolveStageAtTime(concept, stageElapsed);

    if (resolved.stage !== lastStage) {
      lastStage = resolved.stage;
    }

    renderMainBoardFrame(
      displayCtx,
      baseCanvas,
      concept,
      conceptIndex,
      MATH_CONCEPTS.length,
      resolved.stage,
      resolved.progress,
      paused,
      hoveredControlId,
    );
    displayTex.needsUpdate = true;
    dirty = false;
  };

  const jumpToConcept = (nextIdx: number) => {
    const total = MATH_CONCEPTS.length;
    conceptIndex = ((nextIdx % total) + total) % total;
    const d = MATH_CONCEPTS[conceptIndex].stageDurations;
    stageElapsed = paused ? d.introduction + d.construction + d.explanation : 0;
    paintAccumulator = 0;
    lastStage = paused ? 'DISPLAY' : 'INTRODUCTION';
    dirty = true;
    emitState();
  };

  drawCurrent(false);

  return {
    group,
    controlHitTargets,
    update: (dt: number, reducedMotion: boolean) => {
      if (reducedMotion) {
        if (dirty) drawCurrent(true);
        return;
      }

      if (!paused) {
        stageElapsed += dt;
        const concept = MATH_CONCEPTS[conceptIndex];
        const { stage, totalDuration } = resolveStageAtTime(concept, stageElapsed);

        if (stageElapsed >= totalDuration) {
          stageElapsed -= totalDuration;
          conceptIndex = (conceptIndex + 1) % MATH_CONCEPTS.length;
          paintAccumulator = 0;
          lastStage = 'INTRODUCTION';
          dirty = true;
          emitState();
        } else if (stage !== 'DISPLAY') {
          paintAccumulator += dt;
          if (paintAccumulator >= 1 / 45) {
            paintAccumulator = 0;
            dirty = true;
          }
        } else if (lastStage !== 'DISPLAY') {
          dirty = true;
        }
      }

      if (dirty) {
        drawCurrent(false);
      }
    },
    selectConcept: (index: number) => jumpToConcept(index),
    setHoveredControl: (actionId: string | null) => {
      if (hoveredControlId === actionId) return;
      hoveredControlId = actionId;
      dirty = true;
    },
    next: () => jumpToConcept(conceptIndex + 1),
    prev: () => jumpToConcept(conceptIndex - 1),
    setPaused: (nextPaused: boolean) => {
      if (paused === nextPaused) return;
      paused = nextPaused;
      dirty = true;
      emitState();
    },
    togglePause: () => {
      paused = !paused;
      dirty = true;
      emitState();
    },
    getState,
    subscribe: (listener) => {
      listeners.add(listener);
      listener(getState());
      return () => {
        listeners.delete(listener);
      };
    },
    dispose: () => {
      listeners.clear();
      disposables.forEach((d) => d.dispose());
    },
  };
}
