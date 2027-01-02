/**
 * ClassroomFurniture (Phase 8 — Light Oak Desks, Teal/Orange Chairs & Stationery)
 *
 * Refines student desks, classroom chairs, and desk accessories to realistic
 * classroom proportions:
 *   - Desk: 1.20 W × 0.65 D × 0.75 H (light oak tabletop + neutral metal frame)
 *   - Chair: 0.45 seat height, ~0.85 overall height (teal or orange accent + metal frame)
 *   - Accessories: textbooks, lined notebooks, wooden pencils, ruler/set-square,
 *     eraser, and pencil cup resting flush on the desk surface (y = 0.75).
 */
import * as THREE from 'three';

export interface ClassroomFurnitureOptions {
  chairColor?: 'teal' | 'orange';
  stationeryVariant?: 0 | 1 | 2;
  chairOffsetX?: number;
  chairYaw?: number;
}

export interface ClassroomFurnitureHandle {
  group: THREE.Group;
  dispose: () => void;
}

export const FURNITURE_DIMENSIONS = {
  desk: {
    width: 1.2,
    depth: 0.65,
    height: 0.75,
  },
  chair: {
    seatHeight: 0.45,
    overallHeight: 0.85,
  },
} as const;

function createLightOakTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm light oak base
    ctx.fillStyle = '#DFC39B';
    ctx.fillRect(0, 0, w, h);

    // Subtle plank/grain bands
    for (let y = 0; y < h; y += 2) {
      const wave = Math.sin(y * 0.045) * 6 + Math.cos(y * 0.13) * 3;
      const shade = 210 + Math.round(Math.sin(y * 0.09) * 10 + (wave % 6));
      ctx.fillStyle = `rgba(${shade}, ${Math.round(shade * 0.82)}, ${Math.round(shade * 0.6)}, 0.16)`;
      ctx.fillRect(0, y, w, 2);
    }

    // Fine longitudinal oak grain streaks
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 90; i++) {
      const y = (i / 90) * h;
      ctx.strokeStyle =
        i % 3 === 0 ? 'rgba(168, 126, 78, 0.22)' : 'rgba(244, 224, 194, 0.24)';
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 32; x <= w; x += 32) {
        const dy = Math.sin((x + i * 29) * 0.018) * 3.5;
        ctx.lineTo(x, y + dy);
      }
      ctx.stroke();
    }

    // Subtle perimeter bevel highlight
    ctx.strokeStyle = 'rgba(248, 234, 212, 0.45)';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, w - 4, h - 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createWoodRoughnessTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(156, 156, 156)';
    ctx.fillRect(0, 0, size, size);
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const hash = ((x * 73856093) ^ (y * 19349663)) & 255;
        const v = 138 + (hash % 36);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.needsUpdate = true;
  return tex;
}

function createNotebookCoverTexture(
  accentHex: string,
  label: string,
): THREE.CanvasTexture {
  const w = 256;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, w, h);

    // Colored spine & top band
    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 26, h);
    ctx.fillRect(26, 32, w - 26, 46);

    // Subtle ruled lines on cover
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 1.5;
    for (let y = 110; y < h - 30; y += 26) {
      ctx.beginPath();
      ctx.moveTo(46, y);
      ctx.lineTo(w - 24, y);
      ctx.stroke();
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 20px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 42, 55);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFootShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.06,
      size * 0.5,
      size * 0.5,
      size * 0.5,
    );
    grad.addColorStop(0, 'rgba(42, 34, 28, 0.36)');
    grad.addColorStop(0.55, 'rgba(42, 34, 28, 0.13)');
    grad.addColorStop(1, 'rgba(42, 34, 28, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomFurniture(
  options: ClassroomFurnitureOptions = {},
): ClassroomFurnitureHandle {
  const {
    chairColor = 'teal',
    stationeryVariant = 0,
    chairOffsetX = 0,
    chairYaw = 0,
  } = options;

  const group = new THREE.Group();
  group.position.set(2.35, -1.6, 0.35);

  const disposables: Array<{ dispose: () => void }> = [];

  // ── Materials ────────────────────────────────────────────────────────────
  const oakTex = createLightOakTexture();
  const woodRoughnessTex = createWoodRoughnessTexture();
  const lightOakMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughnessMap: woodRoughnessTex,
    roughness: 0.56,
    metalness: 0.02,
  });
  const oakEdgeMat = new THREE.MeshStandardMaterial({
    color: 0xd0ae80,
    roughness: 0.58,
    metalness: 0.02,
  });
  const metalFrameMat = new THREE.MeshStandardMaterial({
    color: 0x4b5563,
    roughness: 0.36,
    metalness: 0.6,
  });
  const metalLightMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.3,
    metalness: 0.7,
  });
  const glideMat = new THREE.MeshStandardMaterial({
    color: 0x1f2937,
    roughness: 0.78,
    metalness: 0.08,
  });
  const chairShellMat = new THREE.MeshStandardMaterial({
    color: chairColor === 'orange' ? 0xff7a00 : 0x0f766e,
    roughness: 0.46,
    metalness: 0.05,
  });
  const pageMat = new THREE.MeshStandardMaterial({
    color: 0xfaf7f0,
    roughness: 0.82,
    metalness: 0.0,
  });
  const orangeBookMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.58,
    metalness: 0.04,
  });
  const tealBookMat = new THREE.MeshStandardMaterial({
    color: 0x0d9488,
    roughness: 0.58,
    metalness: 0.04,
  });
  const navyBookMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a5f,
    roughness: 0.6,
    metalness: 0.04,
  });
  const pencilYellowMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.44,
    metalness: 0.04,
  });
  const eraserPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    roughness: 0.75,
    metalness: 0.0,
  });
  const eraserWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.72,
    metalness: 0.0,
  });
  const graphiteMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.5,
    metalness: 0.2,
  });

  disposables.push(
    oakTex,
    woodRoughnessTex,
    lightOakMat,
    oakEdgeMat,
    metalFrameMat,
    metalLightMat,
    glideMat,
    chairShellMat,
    pageMat,
    orangeBookMat,
    tealBookMat,
    navyBookMat,
    pencilYellowMat,
    eraserPinkMat,
    eraserWhiteMat,
    graphiteMat,
  );

  // ── 1. Student Desk (1.20 W × 0.65 D × 0.75 H) ──────────────────────────
  const W = FURNITURE_DIMENSIONS.desk.width; // 1.20
  const D = FURNITURE_DIMENSIONS.desk.depth; // 0.65
  const H = FURNITURE_DIMENSIONS.desk.height; // 0.75
  const topThickness = 0.032;

  // Light oak desktop slab (top face at exact y = 0.75)
  const topGeo = new THREE.BoxGeometry(W, topThickness, D);
  const topMesh = new THREE.Mesh(topGeo, lightOakMat);
  topMesh.position.set(0, H - topThickness * 0.5, 0);
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  group.add(topMesh);

  // Subtle chamfered under-lip
  const lipGeo = new THREE.BoxGeometry(W - 0.02, 0.012, D - 0.02);
  const lipMesh = new THREE.Mesh(lipGeo, oakEdgeMat);
  lipMesh.position.set(0, H - topThickness - 0.006, 0);
  lipMesh.castShadow = true;
  group.add(lipMesh);

  // Under-desk storage shelf (light oak)
  const shelfGeo = new THREE.BoxGeometry(W - 0.16, 0.018, D - 0.22);
  const shelfMesh = new THREE.Mesh(shelfGeo, oakEdgeMat);
  shelfMesh.position.set(0, 0.56, -0.02);
  shelfMesh.castShadow = true;
  shelfMesh.receiveShadow = true;
  group.add(shelfMesh);

  // Neutral metal frame & 4 legs grounded at y = 0
  const glideH = 0.016;
  const legH = H - topThickness - glideH;
  const legGeo = new THREE.BoxGeometry(0.04, legH, 0.04);
  const glideGeo = new THREE.CylinderGeometry(0.026, 0.03, glideH, 12);
  const deskLegs: Array<[number, number]> = [
    [-W * 0.5 + 0.075, -D * 0.5 + 0.07],
    [W * 0.5 - 0.075, -D * 0.5 + 0.07],
    [-W * 0.5 + 0.075, D * 0.5 - 0.07],
    [W * 0.5 - 0.075, D * 0.5 - 0.07],
  ];

  for (const [lx, lz] of deskLegs) {
    const leg = new THREE.Mesh(legGeo, metalFrameMat);
    leg.position.set(lx, glideH + legH * 0.5, lz);
    leg.castShadow = true;

    const glide = new THREE.Mesh(glideGeo, glideMat);
    glide.position.set(lx, glideH * 0.5, lz);
    glide.castShadow = true;

    group.add(leg, glide);
  }

  // Metal apron rails & side stretchers
  const frontRailGeo = new THREE.BoxGeometry(W - 0.15, 0.032, 0.028);
  const rearApron = new THREE.Mesh(frontRailGeo, metalFrameMat);
  rearApron.position.set(0, H - topThickness - 0.022, -D * 0.5 + 0.07);
  const frontApron = new THREE.Mesh(frontRailGeo, metalFrameMat);
  frontApron.position.set(0, H - topThickness - 0.022, D * 0.5 - 0.07);
  const rearLowBar = new THREE.Mesh(frontRailGeo, metalFrameMat);
  rearLowBar.position.set(0, 0.18, -D * 0.5 + 0.07);

  const sideRailGeo = new THREE.BoxGeometry(0.028, 0.028, D - 0.14);
  for (const sx of [-W * 0.5 + 0.075, W * 0.5 - 0.075]) {
    const topSideRail = new THREE.Mesh(sideRailGeo, metalFrameMat);
    topSideRail.position.set(sx, H - topThickness - 0.022, 0);
    const shelfSideRail = new THREE.Mesh(sideRailGeo, metalFrameMat);
    shelfSideRail.position.set(sx, 0.555, 0);
    const lowSideRail = new THREE.Mesh(sideRailGeo, metalFrameMat);
    lowSideRail.position.set(sx, 0.18, 0);
    group.add(topSideRail, shelfSideRail, lowSideRail);
  }
  group.add(rearApron, frontApron, rearLowBar);

  disposables.push(topGeo, lipGeo, shelfGeo, legGeo, glideGeo, frontRailGeo, sideRailGeo);

  // ── 2. Classroom Chair (Seat H = 0.45, Overall H = 0.85) ─────────────────
  const chairGroup = new THREE.Group();
  const chairZ = 0.54;
  chairGroup.position.set(chairOffsetX, 0, chairZ);
  chairGroup.rotation.y = chairYaw;
  group.add(chairGroup);

  const seatH = FURNITURE_DIMENSIONS.chair.seatHeight; // 0.45
  const overallH = FURNITURE_DIMENSIONS.chair.overallHeight; // 0.85
  const seatW = 0.44;
  const seatD = 0.43;
  const seatThick = 0.032;

  // Ergonomic seat pan (top at y = 0.45)
  const seatGeo = new THREE.BoxGeometry(seatW, seatThick, seatD);
  const seatMesh = new THREE.Mesh(seatGeo, chairShellMat);
  seatMesh.position.set(0, seatH - seatThick * 0.5, 0);
  seatMesh.castShadow = true;
  seatMesh.receiveShadow = true;

  // Rounded front waterfall edge
  const seatLipGeo = new THREE.CylinderGeometry(
    seatThick * 0.5,
    seatThick * 0.5,
    seatW,
    12,
  );
  seatLipGeo.rotateZ(Math.PI * 0.5);
  const seatLip = new THREE.Mesh(seatLipGeo, chairShellMat);
  seatLip.position.set(0, seatH - seatThick * 0.5, -seatD * 0.5);
  seatLip.castShadow = true;

  // Curved backrest (top at y = 0.85)
  const backH = 0.24;
  const backCenterY = overallH - backH * 0.5;
  const backGeo = new THREE.BoxGeometry(0.42, backH, 0.028);
  const backMesh = new THREE.Mesh(backGeo, chairShellMat);
  backMesh.position.set(0, backCenterY, seatD * 0.5 - 0.01);
  backMesh.rotation.x = -0.09;
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;

  // Backrest top rounded cap
  const backCapGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.42, 10);
  backCapGeo.rotateZ(Math.PI * 0.5);
  const backCap = new THREE.Mesh(backCapGeo, chairShellMat);
  backCap.position.set(0, overallH - 0.014, seatD * 0.5 - 0.02);

  // Neutral metal chair uprights & 4 grounded legs
  const spineH = backCenterY - (seatH - 0.04);
  const spineGeo = new THREE.CylinderGeometry(0.013, 0.013, spineH, 8);
  for (const sx of [-0.12, 0.12]) {
    const spine = new THREE.Mesh(spineGeo, metalFrameMat);
    spine.position.set(sx, seatH - 0.04 + spineH * 0.5, seatD * 0.5 + 0.008);
    spine.rotation.x = -0.09;
    spine.castShadow = true;
    chairGroup.add(spine);
  }

  const cGlideH = 0.014;
  const cLegH = seatH - seatThick - cGlideH;
  const cLegGeo = new THREE.CylinderGeometry(0.014, 0.012, cLegH, 10);
  const cGlideGeo = new THREE.CylinderGeometry(0.016, 0.02, cGlideH, 10);
  const chairLegs: Array<[number, number]> = [
    [-seatW * 0.5 + 0.045, -seatD * 0.5 + 0.045],
    [seatW * 0.5 - 0.045, -seatD * 0.5 + 0.045],
    [-seatW * 0.5 + 0.045, seatD * 0.5 - 0.045],
    [seatW * 0.5 - 0.045, seatD * 0.5 - 0.045],
  ];

  for (const [cx, cz] of chairLegs) {
    const leg = new THREE.Mesh(cLegGeo, metalFrameMat);
    leg.position.set(cx, cGlideH + cLegH * 0.5, cz);
    leg.castShadow = true;

    const glide = new THREE.Mesh(cGlideGeo, glideMat);
    glide.position.set(cx, cGlideH * 0.5, cz);
    glide.castShadow = true;

    chairGroup.add(leg, glide);
  }

  // Under-seat chair frame rails
  const cFrameXGeo = new THREE.BoxGeometry(seatW - 0.09, 0.02, 0.02);
  const cFrameZGeo = new THREE.BoxGeometry(0.02, 0.02, seatD - 0.09);
  for (const cz of [-seatD * 0.5 + 0.045, seatD * 0.5 - 0.045]) {
    const bar = new THREE.Mesh(cFrameXGeo, metalFrameMat);
    bar.position.set(0, seatH - seatThick - 0.01, cz);
    chairGroup.add(bar);
  }
  for (const cx of [-seatW * 0.5 + 0.045, seatW * 0.5 - 0.045]) {
    const bar = new THREE.Mesh(cFrameZGeo, metalFrameMat);
    bar.position.set(cx, seatH - seatThick - 0.01, 0);
    chairGroup.add(bar);
  }

  chairGroup.add(seatMesh, seatLip, backMesh, backCap);
  disposables.push(
    seatGeo,
    seatLipGeo,
    backGeo,
    backCapGeo,
    spineGeo,
    cLegGeo,
    cGlideGeo,
    cFrameXGeo,
    cFrameZGeo,
  );

  // ── 3. Notebooks, Textbooks, Pencils & Stationery (resting at y = H) ────
  const surfaceY = H;

  const addBook = (
    w: number,
    h: number,
    d: number,
    x: number,
    baseY: number,
    z: number,
    rotY: number,
    coverMat: THREE.Material,
  ) => {
    const bookGroup = new THREE.Group();
    bookGroup.position.set(x, baseY + h * 0.5, z);
    bookGroup.rotation.y = rotY;

    const coverGeo = new THREE.BoxGeometry(w, h, d);
    const cover = new THREE.Mesh(coverGeo, coverMat);
    cover.castShadow = true;
    cover.receiveShadow = true;

    const pagesGeo = new THREE.BoxGeometry(w - 0.012, h - 0.006, d - 0.012);
    const pages = new THREE.Mesh(pagesGeo, pageMat);
    pages.position.set(0.005, 0, 0);

    bookGroup.add(cover, pages);
    group.add(bookGroup);
    disposables.push(coverGeo, pagesGeo);
  };

  const addPencil = (x: number, z: number, rotY: number, mat: THREE.Material) => {
    const pencilGroup = new THREE.Group();
    const radius = 0.0055;
    pencilGroup.position.set(x, surfaceY + radius, z);
    pencilGroup.rotation.y = rotY;

    const barrelGeo = new THREE.CylinderGeometry(radius, radius, 0.145, 6);
    barrelGeo.rotateZ(Math.PI * 0.5);
    const barrel = new THREE.Mesh(barrelGeo, mat);
    barrel.castShadow = true;

    const ferruleGeo = new THREE.CylinderGeometry(radius * 1.03, radius * 1.03, 0.014, 8);
    ferruleGeo.rotateZ(Math.PI * 0.5);
    const ferrule = new THREE.Mesh(ferruleGeo, metalLightMat);
    ferrule.position.set(-0.079, 0, 0);

    const eraserTipGeo = new THREE.CylinderGeometry(radius, radius, 0.012, 8);
    eraserTipGeo.rotateZ(Math.PI * 0.5);
    const eraserTip = new THREE.Mesh(eraserTipGeo, eraserPinkMat);
    eraserTip.position.set(-0.092, 0, 0);

    const tipWoodGeo = new THREE.ConeGeometry(radius, 0.022, 6);
    tipWoodGeo.rotateZ(-Math.PI * 0.5);
    const tipWood = new THREE.Mesh(tipWoodGeo, oakEdgeMat);
    tipWood.position.set(0.083, 0, 0);

    const leadGeo = new THREE.ConeGeometry(radius * 0.35, 0.008, 6);
    leadGeo.rotateZ(-Math.PI * 0.5);
    const lead = new THREE.Mesh(leadGeo, graphiteMat);
    lead.position.set(0.096, 0, 0);

    pencilGroup.add(barrel, ferrule, eraserTip, tipWood, lead);
    group.add(pencilGroup);
    disposables.push(barrelGeo, ferruleGeo, eraserTipGeo, tipWoodGeo, leadGeo);
  };

  // Notebook with custom lined cover
  const nbTex = createNotebookCoverTexture(
    stationeryVariant === 1 ? '#0F766E' : '#FF7A00',
    stationeryVariant === 1 ? 'GEOMETRY' : 'MATH NOTES',
  );
  const nbMat = new THREE.MeshStandardMaterial({
    map: nbTex,
    roughness: 0.65,
    metalness: 0.02,
  });
  disposables.push(nbTex, nbMat);

  if (stationeryVariant === 0) {
    // Primary notebook + stacked textbooks + ruler + 2 pencils + eraser
    addBook(0.21, 0.016, 0.27, -0.14, surfaceY, 0.04, 0.07, nbMat);
    addBook(0.22, 0.028, 0.28, -0.4, surfaceY, -0.1, -0.05, tealBookMat);
    addBook(0.2, 0.024, 0.26, -0.4, surfaceY + 0.028, -0.1, 0.08, orangeBookMat);
    addPencil(0.06, 0.06, 0.28, pencilYellowMat);
    addPencil(0.11, -0.05, -0.18, tealBookMat);
  } else if (stationeryVariant === 1) {
    // Open study layout: notebook + navy textbook + pencil cup + pencil
    addBook(0.21, 0.016, 0.27, 0.04, surfaceY, 0.05, -0.06, nbMat);
    addBook(0.22, 0.03, 0.28, -0.34, surfaceY, -0.06, 0.12, navyBookMat);
    addPencil(0.24, 0.08, 0.42, pencilYellowMat);

    // Cylindrical stationery cup
    const cupGeo = new THREE.CylinderGeometry(0.032, 0.028, 0.085, 14);
    const cup = new THREE.Mesh(cupGeo, tealBookMat);
    cup.position.set(0.42, surfaceY + 0.0425, -0.16);
    cup.castShadow = true;
    const cupPenGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.13, 6);
    const cupPen = new THREE.Mesh(cupPenGeo, orangeBookMat);
    cupPen.position.set(0.426, surfaceY + 0.075, -0.155);
    cupPen.rotation.z = -0.22;
    group.add(cup, cupPen);
    disposables.push(cupGeo, cupPenGeo);
  } else {
    // Compact arrangement: stacked textbooks + notebook + pencil
    addBook(0.22, 0.028, 0.28, 0.34, surfaceY, -0.08, -0.1, orangeBookMat);
    addBook(0.2, 0.022, 0.26, 0.34, surfaceY + 0.028, -0.08, 0.04, navyBookMat);
    addBook(0.2, 0.015, 0.26, -0.12, surfaceY, 0.06, 0.04, nbMat);
    addPencil(0.08, 0.09, -0.32, pencilYellowMat);
  }

  // Ruler & rectangular eraser on every desk
  const rulerGeo = new THREE.BoxGeometry(0.24, 0.005, 0.034);
  const ruler = new THREE.Mesh(rulerGeo, metalLightMat);
  ruler.position.set(0.24, surfaceY + 0.0025, 0.16);
  ruler.rotation.y = -0.18;
  ruler.castShadow = true;

  const eraserGeo = new THREE.BoxGeometry(0.044, 0.012, 0.024);
  const eraser = new THREE.Mesh(eraserGeo, eraserWhiteMat);
  eraser.position.set(0.15, surfaceY + 0.006, -0.14);
  eraser.rotation.y = 0.22;
  eraser.castShadow = true;

  group.add(ruler, eraser);
  disposables.push(rulerGeo, eraserGeo);

  // ── 4. Grounded Contact Shadows under Desk & Chair Feet ─────────────────
  const footShadowTex = createFootShadowTexture();
  const footShadowMat = new THREE.MeshBasicMaterial({
    map: footShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const footShadowGeo = new THREE.PlaneGeometry(0.18, 0.18);
  footShadowGeo.rotateX(-Math.PI * 0.5);

  const footShadowInst = new THREE.InstancedMesh(footShadowGeo, footShadowMat, 8);
  const dummy = new THREE.Object3D();
  let fsIdx = 0;

  for (const [lx, lz] of deskLegs) {
    dummy.position.set(lx, 0.002, lz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    footShadowInst.setMatrixAt(fsIdx++, dummy.matrix);
  }

  const cosY = Math.cos(chairYaw);
  const sinY = Math.sin(chairYaw);
  for (const [cx, cz] of chairLegs) {
    const rx = cx * cosY + cz * sinY + chairOffsetX;
    const rz = -cx * sinY + cz * cosY + chairZ;
    dummy.position.set(rx, 0.002, rz);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(0.75, 1, 0.75);
    dummy.updateMatrix();
    footShadowInst.setMatrixAt(fsIdx++, dummy.matrix);
  }
  footShadowInst.instanceMatrix.needsUpdate = true;

  group.add(footShadowInst);
  disposables.push(footShadowTex, footShadowMat, footShadowGeo);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
