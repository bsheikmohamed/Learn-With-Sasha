/**
 * ClassroomCourseBooks (Phase 6 — Individual Course Book Design)
 *
 * Builds physically detailed 3D hardcover books for each verified course in
 * COURSE_CATALOG and places them on ClassroomBookshelf's 4 shelf surfaces.
 *
 * Each book has:
 *   - Front cover, back cover, spine, and recessed cream page block
 *   - High-contrast readable spine + front cover typography
 *   - Unique course identifier & stable transform metadata for Phase 7/8 interaction
 */
import * as THREE from 'three';
import type { ClassroomBookshelfHandle } from './ClassroomBookshelf';
import { COURSE_CATALOG, type CourseBookSpec } from './courseCatalog';

export type BookInteractionState =
  'IDLE' | 'HOVERED' | 'FOCUSED' | 'SELECTED' | 'RETURNING' | 'NAVIGATING';

export interface CourseBookHandle {
  spec: CourseBookSpec;
  group: THREE.Group;
  hitTarget: THREE.Mesh;
  defaultPos: THREE.Vector3;
  defaultRotY: number;
  state: BookInteractionState;
  materials: THREE.MeshStandardMaterial[];
}

export interface BookInteractionInput {
  hoveredId: string | null;
  focusedId: string | null;
  selectedId: string | null;
  navigatingId: string | null;
}

export interface ClassroomCourseBooksHandle {
  group: THREE.Group;
  books: CourseBookHandle[];
  setInteraction: (input: BookInteractionInput) => void;
  update: (dt: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function createSpineTexture(
  spec: CourseBookSpec,
  highDetail = true,
): THREE.CanvasTexture {
  const w = highDetail ? 192 : 128;
  const h = highDetail ? 768 : 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const scale = highDetail ? 1 : 2 / 3;
    ctx.scale(scale, scale);
    const lw = 192;
    const lh = 768;
    ctx.fillStyle = spec.coverColor;
    ctx.fillRect(0, 0, lw, lh);

    // Top & bottom architectural accent bands
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(0, 38, lw, 24);
    ctx.fillRect(0, lh - 62, lw, 24);

    // Subtle spine border
    ctx.strokeStyle = 'rgba(42, 31, 23, 0.16)';
    ctx.lineWidth = 5;
    ctx.strokeRect(3, 3, lw - 6, lh - 6);

    // Readable vertical spine title (rotated -90 deg)
    ctx.save();
    ctx.translate(lw * 0.5, lh * 0.5);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = spec.textColor;
    ctx.font = '800 38px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(spec.shortSpine, 0, 0, lh - 170);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = highDetail ? 8 : 1;
  tex.needsUpdate = true;
  return tex;
}

function createCoverTexture(
  spec: CourseBookSpec,
  highDetail = true,
): THREE.CanvasTexture {
  const w = highDetail ? 384 : 256;
  const h = highDetail ? 576 : 384;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const scale = highDetail ? 1 : 2 / 3;
    ctx.scale(scale, scale);
    const lw = 384;
    const lh = 576;
    ctx.fillStyle = spec.coverColor;
    ctx.fillRect(0, 0, lw, lh);

    // Subtle mathematical coordinate motif in cover background
    ctx.strokeStyle =
      spec.textColor === '#FFFFFF'
        ? 'rgba(255, 255, 255, 0.12)'
        : 'rgba(255, 122, 0, 0.12)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lw * 0.68, lh * 0.7, 74, 0, Math.PI * 2);
    ctx.moveTo(lw * 0.68 - 96, lh * 0.7);
    ctx.lineTo(lw * 0.68 + 96, lh * 0.7);
    ctx.moveTo(lw * 0.68, lh * 0.7 - 96);
    ctx.lineTo(lw * 0.68, lh * 0.7 + 96);
    ctx.stroke();

    // Left accent spine strip
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(0, 0, 26, lh);

    // Outer hairline frame
    ctx.strokeStyle = spec.accentColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 34, lw - 68, lh - 68);

    // Category pill
    ctx.fillStyle = spec.accentColor;
    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(spec.category.toUpperCase(), 62, 68, lw - 110);

    // Wrapped readable course title
    ctx.fillStyle = spec.textColor;
    ctx.font = '800 36px ui-sans-serif, system-ui, sans-serif';
    const words = spec.title.split(' ');
    let line = '';
    let y = 142;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > lw - 122) {
        ctx.fillText(line, 62, y);
        line = word;
        y += 44;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 62, y);

    // Bottom Sashainfinity footer mark
    ctx.fillStyle = spec.accentColor;
    ctx.fillRect(62, lh - 84, 72, 6);
    ctx.font = '700 19px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('SASHAINFINITY', 62, lh - 64);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = highDetail ? 8 : 1;
  tex.needsUpdate = true;
  return tex;
}

function createPageBlockTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FAF3E8';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(130, 112, 92, 0.14)';
    for (let x = 4; x < w; x += 6) {
      ctx.fillRect(x, 0, 1.5, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomCourseBooks(
  bookshelf: ClassroomBookshelfHandle,
  highDetail = true,
): ClassroomCourseBooksHandle {
  const group = new THREE.Group();
  const books: CourseBookHandle[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const pageTex = createPageBlockTexture();
  const pageMat = new THREE.MeshStandardMaterial({
    map: pageTex,
    roughness: 0.85,
    metalness: 0.0,
  });
  const bookShadowMat = new THREE.MeshBasicMaterial({
    color: 0x261c14,
    transparent: true,
    opacity: 0.18,
    depthWrite: false,
  });
  const sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });
  disposables.push(pageTex, pageMat, bookShadowMat, sharedHitMat);

  for (const spec of COURSE_CATALOG) {
    const shelfY = bookshelf.shelfTopYs[spec.shelfIndex] ?? bookshelf.shelfTopYs[0];
    const bookGroup = new THREE.Group();
    const pos = new THREE.Vector3(spec.localX, shelfY, 0.06);
    bookGroup.position.copy(pos);
    bookGroup.rotation.y = spec.rotY;

    const spineTex = createSpineTexture(spec, highDetail);
    const coverTex = createCoverTexture(spec, highDetail);

    const coverPlainMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(spec.coverColor),
      roughness: 0.52,
      metalness: 0.06,
      emissive: new THREE.Color(0xff7a00),
      emissiveIntensity: 0,
    });
    const spineMat = new THREE.MeshStandardMaterial({
      map: spineTex,
      roughness: 0.48,
      metalness: 0.06,
      emissive: new THREE.Color(0xff7a00),
      emissiveIntensity: 0,
    });
    const frontCoverMat = new THREE.MeshStandardMaterial({
      map: coverTex,
      roughness: 0.48,
      metalness: 0.06,
      emissive: new THREE.Color(0xff7a00),
      emissiveIntensity: 0,
    });
    disposables.push(spineTex, coverTex, coverPlainMat, spineMat, frontCoverMat);

    const boardThick = 0.008;
    const { height, thickness, depth } = spec;
    const innerH = height - 0.016;
    const innerD = depth - 0.014;
    const innerT = Math.max(0.02, thickness - boardThick * 2);

    // 1. Cream page block recessed inside covers
    const pagesGeo = new THREE.BoxGeometry(innerT, innerH, innerD);
    const pages = new THREE.Mesh(pagesGeo, pageMat);
    pages.position.set(0, height * 0.5, -0.004);
    pages.castShadow = true;
    pages.receiveShadow = true;

    // 2. Left & right hardcover boards
    const boardGeo = new THREE.BoxGeometry(boardThick, height, depth);
    const leftBoard = new THREE.Mesh(boardGeo, frontCoverMat);
    leftBoard.position.set(-(innerT * 0.5 + boardThick * 0.5), height * 0.5, 0);
    leftBoard.castShadow = true;
    leftBoard.receiveShadow = true;

    const rightBoard = new THREE.Mesh(boardGeo, coverPlainMat);
    rightBoard.position.set(innerT * 0.5 + boardThick * 0.5, height * 0.5, 0);
    rightBoard.castShadow = true;
    rightBoard.receiveShadow = true;

    // 3. Spine facing +Z (toward classroom camera)
    const spineGeo = new THREE.BoxGeometry(thickness, height, 0.012);
    const spine = new THREE.Mesh(spineGeo, spineMat);
    spine.position.set(0, height * 0.5, depth * 0.5);
    spine.castShadow = true;
    spine.receiveShadow = true;

    // 4. Subtle shelf contact shadow strip beneath book
    const bShadowGeo = new THREE.PlaneGeometry(thickness + 0.016, depth + 0.016);
    const bShadow = new THREE.Mesh(bShadowGeo, bookShadowMat);
    bShadow.rotation.x = -Math.PI / 2;
    bShadow.position.set(0, 0.002, 0);

    // 5. Dedicated invisible hit-target box for crisp Phase 7/8 raycasting
    const hitGeo = new THREE.BoxGeometry(thickness + 0.02, height + 0.02, depth + 0.02);
    const hitTarget = new THREE.Mesh(hitGeo, sharedHitMat);
    hitTarget.position.set(0, height * 0.5, 0);
    hitTarget.userData = { courseId: spec.id };

    bookGroup.add(pages, leftBoard, rightBoard, spine, bShadow, hitTarget);
    disposables.push(pagesGeo, boardGeo, spineGeo, bShadowGeo, hitGeo);

    group.add(bookGroup);
    books.push({
      spec,
      group: bookGroup,
      hitTarget,
      defaultPos: pos.clone(),
      defaultRotY: spec.rotY,
      state: 'IDLE',
      materials: [coverPlainMat, spineMat, frontCoverMat],
    });
  }

  // Additional realistic non-interactive classroom reference volumes filling the expanded 2.65m shelves
  const extraVolumes: ReadonlyArray<{
    shelfIndex: 0 | 1 | 2 | 3;
    localX: number;
    rotY: number;
    rotZ?: number;
    height: number;
    thickness: number;
    depth: number;
    color: string;
    bandColor: string;
  }> = [
    // Shelf 3 (top) — right-side & far-left clusters (clear of COURSE_CATALOG at -0.46..-0.24)
    {
      shelfIndex: 3,
      localX: -1.04,
      rotY: 0.04,
      height: 0.34,
      thickness: 0.072,
      depth: 0.24,
      color: '#2A1F17',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 3,
      localX: -0.95,
      rotY: 0.02,
      height: 0.31,
      thickness: 0.062,
      depth: 0.23,
      color: '#FFF8F0',
      bandColor: '#E86500',
    },
    {
      shelfIndex: 3,
      localX: -0.87,
      rotY: -0.02,
      height: 0.36,
      thickness: 0.078,
      depth: 0.25,
      color: '#4A382B',
      bandColor: '#FFB15E',
    },
    {
      shelfIndex: 3,
      localX: -0.77,
      rotY: 0.05,
      rotZ: -0.06,
      height: 0.29,
      thickness: 0.064,
      depth: 0.22,
      color: '#E86500',
      bandColor: '#FFFFFF',
    },
    {
      shelfIndex: 3,
      localX: 0.28,
      rotY: -0.04,
      height: 0.35,
      thickness: 0.076,
      depth: 0.24,
      color: '#FFFFFF',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 3,
      localX: 0.38,
      rotY: -0.02,
      height: 0.32,
      thickness: 0.068,
      depth: 0.23,
      color: '#5C4738',
      bandColor: '#FFB15E',
    },
    {
      shelfIndex: 3,
      localX: 0.48,
      rotY: 0.03,
      height: 0.36,
      thickness: 0.082,
      depth: 0.25,
      color: '#FF7A00',
      bandColor: '#FFF8F0',
    },
    {
      shelfIndex: 3,
      localX: 0.59,
      rotY: -0.05,
      height: 0.3,
      thickness: 0.064,
      depth: 0.22,
      color: '#2A1F17',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 3,
      localX: 0.88,
      rotY: 0.06,
      rotZ: 0.07,
      height: 0.33,
      thickness: 0.072,
      depth: 0.24,
      color: '#FFB15E',
      bandColor: '#2A1F17',
    },
    {
      shelfIndex: 3,
      localX: 0.99,
      rotY: 0.02,
      height: 0.35,
      thickness: 0.076,
      depth: 0.24,
      color: '#FFF8F0',
      bandColor: '#E86500',
    },
    // Shelf 2 — split by center divider at x = 0 (clear of -0.44 and +0.34)
    {
      shelfIndex: 2,
      localX: -1.02,
      rotY: 0.03,
      height: 0.33,
      thickness: 0.074,
      depth: 0.24,
      color: '#E86500',
      bandColor: '#FFFFFF',
    },
    {
      shelfIndex: 2,
      localX: -0.92,
      rotY: -0.02,
      height: 0.36,
      thickness: 0.08,
      depth: 0.25,
      color: '#2A1F17',
      bandColor: '#FFB15E',
    },
    {
      shelfIndex: 2,
      localX: -0.82,
      rotY: 0.04,
      height: 0.3,
      thickness: 0.066,
      depth: 0.22,
      color: '#FFFFFF',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 2,
      localX: 0.62,
      rotY: -0.04,
      height: 0.34,
      thickness: 0.076,
      depth: 0.24,
      color: '#4A382B',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 2,
      localX: 0.72,
      rotY: 0.02,
      height: 0.31,
      thickness: 0.066,
      depth: 0.23,
      color: '#FFF8F0',
      bandColor: '#E86500',
    },
    {
      shelfIndex: 2,
      localX: 0.82,
      rotY: -0.03,
      height: 0.35,
      thickness: 0.078,
      depth: 0.24,
      color: '#FF7A00',
      bandColor: '#FFFFFF',
    },
    // Shelf 1 — open span (clear of -0.32 and -0.20)
    {
      shelfIndex: 1,
      localX: -0.96,
      rotY: 0.04,
      height: 0.34,
      thickness: 0.076,
      depth: 0.24,
      color: '#2A1F17',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 1,
      localX: -0.86,
      rotY: -0.02,
      height: 0.31,
      thickness: 0.066,
      depth: 0.23,
      color: '#FFF8F0',
      bandColor: '#E86500',
    },
    {
      shelfIndex: 1,
      localX: 0.32,
      rotY: 0.03,
      height: 0.35,
      thickness: 0.08,
      depth: 0.25,
      color: '#E86500',
      bandColor: '#FFF8F0',
    },
    {
      shelfIndex: 1,
      localX: 0.43,
      rotY: -0.04,
      height: 0.32,
      thickness: 0.07,
      depth: 0.23,
      color: '#FFFFFF',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 1,
      localX: 0.53,
      rotY: 0.02,
      height: 0.34,
      thickness: 0.074,
      depth: 0.24,
      color: '#5C4738',
      bandColor: '#FFB15E',
    },
    // Shelf 0 — bottom (clear of -0.40)
    {
      shelfIndex: 0,
      localX: -0.98,
      rotY: 0.02,
      height: 0.35,
      thickness: 0.08,
      depth: 0.25,
      color: '#FFF8F0',
      bandColor: '#FF7A00',
    },
    {
      shelfIndex: 0,
      localX: -0.88,
      rotY: -0.03,
      height: 0.32,
      thickness: 0.07,
      depth: 0.23,
      color: '#E86500',
      bandColor: '#FFFFFF',
    },
    {
      shelfIndex: 0,
      localX: 0.36,
      rotY: 0.04,
      height: 0.34,
      thickness: 0.076,
      depth: 0.24,
      color: '#4A382B',
      bandColor: '#FFB15E',
    },
    {
      shelfIndex: 0,
      localX: 0.47,
      rotY: -0.02,
      height: 0.36,
      thickness: 0.082,
      depth: 0.25,
      color: '#FF7A00',
      bandColor: '#FFFFFF',
    },
    {
      shelfIndex: 0,
      localX: 0.58,
      rotY: 0.03,
      height: 0.31,
      thickness: 0.068,
      depth: 0.23,
      color: '#FFFFFF',
      bandColor: '#E86500',
    },
  ];

  for (const ev of extraVolumes) {
    const shelfY = bookshelf.shelfTopYs[ev.shelfIndex] ?? bookshelf.shelfTopYs[0];
    const bGroup = new THREE.Group();
    bGroup.position.set(ev.localX, shelfY, 0.06);
    bGroup.rotation.y = ev.rotY;
    if (ev.rotZ) bGroup.rotation.z = ev.rotZ;

    const cMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ev.color),
      roughness: 0.58,
      metalness: 0.04,
    });
    const bandMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(ev.bandColor),
      roughness: 0.45,
      metalness: 0.12,
    });
    disposables.push(cMat, bandMat);

    const innerH = ev.height - 0.016;
    const innerD = ev.depth - 0.014;
    const innerT = Math.max(0.02, ev.thickness - 0.016);

    const pGeo = new THREE.BoxGeometry(innerT, innerH, innerD);
    const pMesh = new THREE.Mesh(pGeo, pageMat);
    pMesh.position.set(0, ev.height * 0.5, -0.004);
    pMesh.castShadow = highDetail;
    pMesh.receiveShadow = true;

    const cGeo = new THREE.BoxGeometry(ev.thickness, ev.height, ev.depth);
    const cMesh = new THREE.Mesh(cGeo, cMat);
    cMesh.position.set(0, ev.height * 0.5, 0);
    cMesh.castShadow = highDetail;
    cMesh.receiveShadow = true;

    const bGeo = new THREE.BoxGeometry(ev.thickness + 0.002, 0.022, 0.016);
    const bTop = new THREE.Mesh(bGeo, bandMat);
    bTop.position.set(0, ev.height * 0.82, ev.depth * 0.5);
    const bBot = new THREE.Mesh(bGeo, bandMat);
    bBot.position.set(0, ev.height * 0.16, ev.depth * 0.5);

    bGroup.add(pMesh, cMesh, bTop, bBot);
    disposables.push(pGeo, cGeo, bGeo);
    group.add(bGroup);
  }

  let interaction: BookInteractionInput = {
    hoveredId: null,
    focusedId: null,
    selectedId: null,
    navigatingId: null,
  };

  const resolveState = (book: CourseBookHandle): BookInteractionState => {
    const id = book.spec.id;
    if (interaction.navigatingId === id) return 'NAVIGATING';
    if (interaction.selectedId === id) return 'SELECTED';
    if (interaction.focusedId === id) return 'FOCUSED';
    if (interaction.hoveredId === id) return 'HOVERED';
    const displaced =
      Math.abs(book.group.position.z - book.defaultPos.z) > 0.002 ||
      Math.abs(book.group.rotation.y - book.defaultRotY) > 0.002;
    return displaced ? 'RETURNING' : 'IDLE';
  };

  return {
    group,
    books,
    setInteraction: (next) => {
      interaction = next;
    },
    update: (dt: number, reducedMotion: boolean) => {
      const k = reducedMotion ? 1 : 1 - Math.exp(-8.5 * dt);
      for (const book of books) {
        const nextState = resolveState(book);
        book.state = nextState;

        let targetZ = book.defaultPos.z;
        let targetY = book.defaultPos.y;
        let targetRotY = book.defaultRotY;
        let targetEmissive = 0;

        if (nextState === 'SELECTED' || nextState === 'NAVIGATING') {
          targetZ = book.defaultPos.z + 0.15;
          targetY = book.defaultPos.y + 0.012;
          targetRotY = book.defaultRotY - 0.22;
          targetEmissive = nextState === 'NAVIGATING' ? 0.28 : 0.2;
        } else if (nextState === 'HOVERED' || nextState === 'FOCUSED') {
          targetZ = book.defaultPos.z + 0.036;
          targetEmissive = 0.14;
        }

        book.group.position.z += (targetZ - book.group.position.z) * k;
        book.group.position.y += (targetY - book.group.position.y) * k;
        book.group.rotation.y += (targetRotY - book.group.rotation.y) * k;

        for (const mat of book.materials) {
          mat.emissiveIntensity += (targetEmissive - mat.emissiveIntensity) * k;
        }
      }
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
