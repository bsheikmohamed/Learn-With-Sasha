/**
 * ClassroomBookshelf (Phase 5 — Premium 3D Classroom Bookshelf)
 *
 * Architectural bookshelf aligned against the right classroom wall at
 * [6.62, -1.6, -3.85] (facing -X, width 1.75m, height 2.25m, depth 0.54m).
 *
 * Features:
 *   - Procedural natural wood grain shelves with beveled front lips & orange inlays
 *   - Warm-white vertical side stiles, top cornice cap, and grooved rear panel
 *   - Satin-metal corner brackets, hex fasteners, shelf pins, and leveling feet
 *   - Ample vertical shelf clearance (~0.44m per tier) reserved for Phase 6 books
 */
import * as THREE from 'three';

export interface ClassroomBookshelfHandle {
  group: THREE.Group;
  /** Local Y coordinates of the top surface of each book-bearing shelf (bottom -> top). */
  shelfTopYs: number[];
  /** Usable inner width along local X and depth along local Z for book placement. */
  innerSpan: { width: number; depth: number };
  dispose: () => void;
}

function createWoodGrainTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#C49464';
    ctx.fillRect(0, 0, w, h);

    // Richer warm-oak horizontal wood grain bands
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.14) * 0.5 + Math.cos(y * 0.045) * 0.5;
      const alpha = 0.07 + Math.abs(wave) * 0.09;
      ctx.fillStyle =
        wave > 0 ? `rgba(110, 68, 32, ${alpha})` : `rgba(232, 200, 162, ${alpha * 0.85})`;
      ctx.fillRect(0, y, w, 2);
    }

    // Fine organic fiber streaks
    ctx.strokeStyle = 'rgba(98, 58, 26, 0.14)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 48; i++) {
      const sy = ((i * 37) % h) + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, sy);
      ctx.bezierCurveTo(
        w * 0.33,
        sy + Math.sin(i) * 3,
        w * 0.66,
        sy - Math.cos(i) * 3,
        w,
        sy,
      );
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function createBackPanelTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#F7EFE4';
    ctx.fillRect(0, 0, w, h);

    // Subtle interior bay ambient shading gradient
    const shade = ctx.createLinearGradient(0, 0, w, 0);
    shade.addColorStop(0, 'rgba(74, 56, 43, 0.12)');
    shade.addColorStop(0.1, 'rgba(74, 56, 43, 0)');
    shade.addColorStop(0.9, 'rgba(74, 56, 43, 0)');
    shade.addColorStop(1, 'rgba(74, 56, 43, 0.12)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);

    // Crisp architectural vertical beadboard grooves
    ctx.strokeStyle = 'rgba(188, 174, 158, 0.72)';
    ctx.lineWidth = 2;
    const cols = 12;
    for (let i = 1; i < cols; i++) {
      const x = (i / cols) * w;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Subtle horizontal mathematical subdivision lines matching shelf bays
    ctx.strokeStyle = 'rgba(232, 101, 0, 0.14)';
    ctx.lineWidth = 1.5;
    for (const ry of [0.24, 0.49, 0.74]) {
      ctx.beginPath();
      ctx.moveTo(0, h * ry);
      ctx.lineTo(w, h * ry);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomBookshelf(highDetail = true): ClassroomBookshelfHandle {
  const group = new THREE.Group();
  // Expanded architectural bookshelf flush against rightWall (x = 7.0, D = 0.56 -> back at x = 6.99),
  // grounded on floorY = -1.6 with generous 2.65m length along the right wall.
  group.position.set(6.71, -1.6, -3.35);
  group.rotation.y = -Math.PI / 2; // local +Z faces -X (into classroom)

  const disposables: Array<{ dispose: () => void }> = [];

  const W = 2.65; // expanded width along local X (world Z)
  const H = 2.52; // expanded total height
  const D = 0.56; // depth along local Z (world X)
  const sideThick = 0.06;
  const shelfThick = 0.048;
  const plinthH = 0.14;
  const footH = 0.045;
  const innerW = W - sideThick * 2; // 1.64m

  const woodTex = createWoodGrainTexture();
  const backTex = createBackPanelTexture();

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.68,
    metalness: 0.02,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.04,
  });
  const warmMat = new THREE.MeshStandardMaterial({
    map: backTex,
    roughness: 0.76,
    metalness: 0.02,
  });
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.36,
    metalness: 0.38,
  });
  const deepOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.34,
    metalness: 0.44,
  });
  const satinMetalMat = new THREE.MeshStandardMaterial({
    color: 0xbcb5ad,
    roughness: 0.34,
    metalness: 0.68,
  });

  disposables.push(
    woodTex,
    backTex,
    woodMat,
    whiteMat,
    warmMat,
    orangeMat,
    deepOrangeMat,
    satinMetalMat,
  );

  // Soft floor contact shadow beneath bookshelf base
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 128;
  shadowCanvas.height = 64;
  const sCtx = shadowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(64, 32, 8, 64, 32, 62);
    grad.addColorStop(0, 'rgba(38, 28, 20, 0.28)');
    grad.addColorStop(0.65, 'rgba(38, 28, 20, 0.11)');
    grad.addColorStop(1, 'rgba(38, 28, 20, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 64);
  }
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowGeo = new THREE.PlaneGeometry(W + 0.24, D + 0.14);
  const shelfShadow = new THREE.Mesh(shadowGeo, shadowMat);
  shelfShadow.rotation.x = -Math.PI / 2;
  shelfShadow.position.set(0, 0.004, 0.11);
  group.add(shelfShadow);
  disposables.push(shadowTex, shadowMat, shadowGeo);

  // 1. Base leveling feet (4 satin metal feet + orange floor pads grounded at y = 0)
  const padGeo = new THREE.CylinderGeometry(0.036, 0.042, 0.014, 12);
  const stemGeo = new THREE.CylinderGeometry(0.022, 0.026, footH - 0.014, 10);
  const footPositions: Array<[number, number]> = [
    [-W * 0.5 + 0.08, -D * 0.5 + 0.08],
    [W * 0.5 - 0.08, -D * 0.5 + 0.08],
    [-W * 0.5 + 0.08, D * 0.5 - 0.08],
    [W * 0.5 - 0.08, D * 0.5 - 0.08],
  ];
  for (const [fx, fz] of footPositions) {
    const pad = new THREE.Mesh(padGeo, orangeMat);
    pad.position.set(fx, 0.007, fz);
    const stem = new THREE.Mesh(stemGeo, satinMetalMat);
    stem.position.set(fx, 0.014 + (footH - 0.014) * 0.5, fz);
    group.add(pad, stem);
  }
  disposables.push(padGeo, stemGeo);

  // 2. Recessed plinth base + bottom kickplate
  const plinthGeo = new THREE.BoxGeometry(W - 0.06, plinthH - footH, D - 0.05);
  const plinth = new THREE.Mesh(plinthGeo, whiteMat);
  plinth.position.set(0, footH + (plinthH - footH) * 0.5, -0.01);
  plinth.castShadow = true;
  plinth.receiveShadow = true;

  const plinthTrimGeo = new THREE.BoxGeometry(W - 0.04, 0.02, 0.02);
  const plinthTrim = new THREE.Mesh(plinthTrimGeo, orangeMat);
  plinthTrim.position.set(0, footH + 0.012, D * 0.5 - 0.025);
  group.add(plinth, plinthTrim);
  disposables.push(plinthGeo, plinthTrimGeo);

  // 3. Main vertical side stiles + front beveled pilasters + center structural divider
  const sideH = H - footH;
  const sideGeo = new THREE.BoxGeometry(sideThick, sideH, D);
  const frontBeadGeo = new THREE.BoxGeometry(0.022, sideH - 0.06, 0.022);
  for (const sign of [-1, 1]) {
    const side = new THREE.Mesh(sideGeo, whiteMat);
    side.position.set(sign * (W * 0.5 - sideThick * 0.5), footH + sideH * 0.5, 0);
    side.castShadow = true;
    side.receiveShadow = true;

    const bead = new THREE.Mesh(frontBeadGeo, orangeMat);
    bead.position.set(
      sign * (W * 0.5 - sideThick * 0.5),
      footH + sideH * 0.5,
      D * 0.5 + 0.005,
    );
    group.add(side, bead);
  }
  disposables.push(sideGeo, frontBeadGeo);

  // 4. Recessed grooved rear structural panel
  const backGeo = new THREE.BoxGeometry(innerW + 0.02, sideH - plinthH + 0.04, 0.028);
  const backPanel = new THREE.Mesh(backGeo, warmMat);
  backPanel.position.set(0, plinthH + (sideH - plinthH) * 0.5, -D * 0.5 + 0.024);
  backPanel.receiveShadow = true;
  group.add(backPanel);
  disposables.push(backGeo);

  // 5. Four book-bearing natural wood shelves + top cornice cap
  // Bottom -> Top shelf center Ys giving ~0.53m clear vertical height per bay
  const shelfCenterYs = [plinthH + shelfThick * 0.5, 0.74, 1.32, 1.9];
  const shelfTopYs: number[] = [];

  const shelfGeo = new THREE.BoxGeometry(innerW, shelfThick, D - 0.04);
  const shelfLipGeo = new THREE.BoxGeometry(innerW + 0.004, 0.014, 0.018);
  const shelfBullnoseGeo = new THREE.BoxGeometry(innerW + 0.004, 0.018, 0.022);
  const dadoJointGeo = new THREE.BoxGeometry(0.016, shelfThick + 0.012, D - 0.03);
  const pinGeo = highDetail ? new THREE.CylinderGeometry(0.009, 0.009, 0.028, 8) : null;
  const tickGeo = highDetail ? new THREE.BoxGeometry(0.008, 0.012, 0.008) : null;

  for (const sy of shelfCenterYs) {
    const shelf = new THREE.Mesh(shelfGeo, woodMat);
    shelf.position.set(0, sy, 0.005);
    shelf.castShadow = highDetail;
    shelf.receiveShadow = true;

    // Stepped wood front bullnose overhang + recessed orange inlay groove beneath
    const bullnose = new THREE.Mesh(shelfBullnoseGeo, woodMat);
    bullnose.position.set(0, sy + shelfThick * 0.5 - 0.009, D * 0.5 - 0.004);
    bullnose.castShadow = highDetail;

    const lip = new THREE.Mesh(shelfLipGeo, orangeMat);
    lip.position.set(0, sy - shelfThick * 0.5 + 0.008, D * 0.5 - 0.006);

    group.add(shelf, bullnose, lip);
    shelfTopYs.push(sy + shelfThick * 0.5);

    // Structural dado joint collars where shelf meets side stiles
    for (const sign of [-1, 1]) {
      const collar = new THREE.Mesh(dadoJointGeo, whiteMat);
      collar.position.set(sign * (innerW * 0.5 - 0.006), sy, 0.004);
      group.add(collar);
    }

    // Precision mathematical graduation ticks along shelf front edge (desktop/tablet)
    if (tickGeo) {
      for (const tx of [-0.96, -0.48, 0, 0.48, 0.96]) {
        const tick = new THREE.Mesh(tickGeo, satinMetalMat);
        tick.position.set(tx, sy - shelfThick * 0.5 + 0.008, D * 0.5 + 0.005);
        group.add(tick);
      }
    }

    // Satin-metal shelf support pins beneath shelf ends (desktop/tablet)
    if (pinGeo) {
      for (const sign of [-1, 1]) {
        for (const pz of [-D * 0.28, D * 0.28]) {
          const pin = new THREE.Mesh(pinGeo, satinMetalMat);
          pin.rotation.z = Math.PI * 0.5;
          pin.position.set(
            sign * (innerW * 0.5 - 0.01),
            sy - shelfThick * 0.5 - 0.006,
            pz,
          );
          group.add(pin);
        }
      }
    }
  }
  disposables.push(shelfGeo, shelfLipGeo, shelfBullnoseGeo, dadoJointGeo);
  if (pinGeo) disposables.push(pinGeo);
  if (tickGeo) disposables.push(tickGeo);

  // Subtle geometric L-bookends to anchor curated book clusters on shelves 3 & 1
  const bookendVGeo = new THREE.BoxGeometry(0.016, 0.19, 0.18);
  const bookendHGeo = new THREE.BoxGeometry(0.09, 0.012, 0.18);
  for (const [bx, sIdx] of [
    [-0.14, 3],
    [-0.08, 1],
  ] as const) {
    const sy = shelfTopYs[sIdx] ?? shelfTopYs[0];
    const bev = new THREE.Mesh(bookendVGeo, satinMetalMat);
    bev.position.set(bx, sy + 0.095, 0.06);
    const beh = new THREE.Mesh(bookendHGeo, deepOrangeMat);
    beh.position.set(bx - 0.04, sy + 0.006, 0.06);
    group.add(bev, beh);
  }
  disposables.push(bookendVGeo, bookendHGeo);

  // Center vertical structural dividers on alternating tiers for geometric rhythm
  const divGeo = new THREE.BoxGeometry(0.036, 0.532, D - 0.08);
  const divLow = new THREE.Mesh(divGeo, whiteMat);
  divLow.position.set(0, (shelfCenterYs[0] + shelfCenterYs[1]) * 0.5, -0.005);
  divLow.castShadow = true;
  const divHigh = new THREE.Mesh(divGeo, whiteMat);
  divHigh.position.set(0, (shelfCenterYs[2] + shelfCenterYs[3]) * 0.5, -0.005);
  divHigh.castShadow = true;
  group.add(divLow, divHigh);
  disposables.push(divGeo);

  // 6. Top architectural cornice cap + corner joint brackets & hex bolts
  const corniceH = 0.07;
  const corniceGeo = new THREE.BoxGeometry(W + 0.04, corniceH, D + 0.04);
  const cornice = new THREE.Mesh(corniceGeo, whiteMat);
  cornice.position.set(0, H - corniceH * 0.5, 0.01);
  cornice.castShadow = true;
  cornice.receiveShadow = true;

  const corniceAccentGeo = new THREE.BoxGeometry(W + 0.05, 0.022, 0.022);
  const corniceAccent = new THREE.Mesh(corniceAccentGeo, deepOrangeMat);
  corniceAccent.position.set(0, H - corniceH * 0.5, D * 0.5 + 0.032);
  group.add(cornice, corniceAccent);
  disposables.push(corniceGeo, corniceAccentGeo);

  const bracketGeo = new THREE.BoxGeometry(0.09, 0.09, 0.024);
  const boltGeo = highDetail ? new THREE.CylinderGeometry(0.011, 0.011, 0.028, 6) : null;
  for (const bx of [-W * 0.5 + 0.05, W * 0.5 - 0.05]) {
    for (const by of [plinthH + 0.04, H - corniceH - 0.04]) {
      const bracket = new THREE.Mesh(bracketGeo, satinMetalMat);
      bracket.position.set(bx, by, D * 0.5 + 0.006);
      group.add(bracket);
      if (boltGeo) {
        const bolt = new THREE.Mesh(boltGeo, deepOrangeMat);
        bolt.rotation.x = Math.PI * 0.5;
        bolt.position.set(bx, by, D * 0.5 + 0.014);
        group.add(bolt);
      }
    }
  }
  disposables.push(bracketGeo);
  if (boltGeo) disposables.push(boltGeo);

  // Restrained geometric diamond inlays along top cornice accent (desktop/tablet)
  if (highDetail) {
    const inlayGeo = new THREE.BoxGeometry(0.024, 0.024, 0.014);
    for (const ix of [-0.98, -0.49, 0, 0.49, 0.98]) {
      const inlay = new THREE.Mesh(inlayGeo, satinMetalMat);
      inlay.rotation.z = Math.PI * 0.25;
      inlay.position.set(ix, H - corniceH * 0.5, D * 0.5 + 0.044);
      group.add(inlay);
    }
    disposables.push(inlayGeo);
  }

  return {
    group,
    shelfTopYs,
    innerSpan: { width: innerW, depth: D - 0.06 },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
