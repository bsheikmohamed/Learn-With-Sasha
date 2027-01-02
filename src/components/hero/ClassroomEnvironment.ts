/**
 * ClassroomEnvironment (Level 3 — Mathematical Classroom Walls)
 *
 * Preserves the Level 1 Floor and Ceiling while upgrading the Rear, Left,
 * and Right classroom walls into multi-layered mathematical architectural
 * structures using:
 *   - High-resolution procedural mathematical surface maps (Large/Medium/Micro)
 *     integrating Cartesian grids, Fibonacci patterns, Pi circular diagrams,
 *     trigonometric curves, algebraic equations, matrices, fractal subdivisions,
 *     geometric tessellation, and symmetrical numerical sequences.
 *   - Multi-layer 3D recessed panels, elevated borders, orange metallic trim,
 *     and InstancedMesh geometric subdivisions & structural connectors.
 *
 * Does NOT modify Sasha, boards, desk, or bench.
 */
import * as THREE from 'three';
import { CLASSROOM_LAYOUT } from './classroomLayout';

export interface ClassroomEnvHandle {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Generates a 2048x1024 architectural mathematical blueprint texture for the walls.
 * Coordinates are derived directly from the 3D wall dimensions and bay frames
 * (`rear`: 14m x 6.8m, `left`/`right`: 12m x 6.8m) so every diagram sits strictly
 * inside its physical 3D frame without crossing pilasters, transoms, or boards.
 */
function createMathematicalWallTexture(
  _variant: 'rear' | 'left' | 'right',
): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Warm white architectural base
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, w, h);

    // ── MICRO DETAIL: Fine neutral-gray millimeter grid & tessellation ─────
    ctx.strokeStyle = '#ECE8E2';
    ctx.lineWidth = 1;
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

    // Subtle geometric tessellation (triangular lattice) across upper wall band
    ctx.strokeStyle = 'rgba(200, 194, 186, 0.34)';
    ctx.lineWidth = 1;
    const triW = 64;
    const triH = 55.4;
    for (let row = 0; row < 12; row++) {
      const y = row * triH;
      const offset = (row % 2) * (triW * 0.5);
      for (let col = -1; col <= w / triW + 1; col++) {
        const x = col * triW + offset;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + triW * 0.5, y + triH);
        ctx.lineTo(x - triW * 0.5, y + triH);
        ctx.closePath();
        ctx.stroke();
      }
    }

    // Walls carry no educational diagrams or concept illustrations.
    // Side walls remain clean and uncluttered, preserving architectural panels only.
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

/**
 * Generates a 2048x2048 mathematical floor tile & coordinate blueprint texture
 * integrating Cartesian axes, matrix tile subdivisions, geometric tessellations,
 * symmetrical numerical sequences, and polar pi-rings around Sasha's stance.
 */
function createMathematicalFloorTexture(): THREE.CanvasTexture {
  const size = 2048;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Natural warm honey-oak classroom wood flooring (visually distinct from #FFFDF9 walls)
    ctx.fillStyle = '#D9BC99';
    ctx.fillRect(0, 0, size, size);

    const cols = 10;
    const rows = 8;
    const cellW = size / cols;
    const cellH = size / rows;

    // 1. Natural wood plank panels with subtle grain & tonal variation
    const plankTones = ['#DEC29F', '#D4B48E', '#E3C8A8', '#CEAC84', '#D9BA95'];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellW;
        const y = r * cellH;
        const parity = (r + c) % 2 === 0;
        const tone = plankTones[(r * 3 + c * 5) % plankTones.length];
        ctx.fillStyle = tone;
        ctx.fillRect(x, y, cellW, cellH);

        // Wood plank sub-boards (3 longitudinal planks per architectural tile)
        const plankCount = 3;
        const plankW = cellW / plankCount;
        for (let p = 0; p < plankCount; p++) {
          const px = x + p * plankW;
          const subTone = ((r + c + p) % 3) - 1;
          ctx.fillStyle =
            subTone > 0
              ? 'rgba(255, 244, 228, 0.14)'
              : subTone < 0
                ? 'rgba(130, 88, 48, 0.10)'
                : 'rgba(180, 134, 86, 0.05)';
          ctx.fillRect(px, y, plankW, cellH);

          // Fine longitudinal wood grain fibers
          ctx.strokeStyle = 'rgba(122, 82, 46, 0.13)';
          ctx.lineWidth = 1;
          for (let g = 1; g <= 5; g++) {
            const gx = px + (g / 6) * plankW;
            ctx.beginPath();
            ctx.moveTo(gx, y);
            ctx.bezierCurveTo(
              gx + Math.sin(r + g) * 3,
              y + cellH * 0.35,
              gx - Math.cos(c + g) * 3,
              y + cellH * 0.7,
              gx,
              y + cellH,
            );
            ctx.stroke();
          }

          // Subtle plank joint seam
          ctx.strokeStyle = 'rgba(112, 74, 40, 0.22)';
          ctx.lineWidth = 1.2;
          ctx.strokeRect(px, y, plankW, cellH);
        }

        // Architectural tile border & subtle golden-ratio inlay
        ctx.strokeStyle = 'rgba(104, 68, 36, 0.32)';
        ctx.lineWidth = 2.2;
        ctx.strokeRect(x, y, cellW, cellH);

        const pad = cellW * 0.12;
        ctx.strokeStyle = 'rgba(255, 248, 240, 0.26)';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(x + pad, y + pad, cellW - pad * 2, cellH - pad * 2);

        // Restrained geometric diamond inlay on alternating tiles
        const underFurniture = c >= 7 && r >= 5;
        if (parity && !underFurniture) {
          ctx.beginPath();
          ctx.moveTo(x + cellW * 0.5, y + pad);
          ctx.lineTo(x + cellW - pad, y + cellH * 0.5);
          ctx.lineTo(x + cellW * 0.5, y + cellH - pad);
          ctx.lineTo(x + pad, y + cellH * 0.5);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(232, 101, 0, 0.22)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Subtle coordinate index mark
        if (!underFurniture) {
          ctx.fillStyle = 'rgba(92, 62, 34, 0.42)';
          ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
          ctx.textAlign = 'left';
          ctx.fillText(`(${c - 5},${4 - r})`, x + pad + 6, y + pad + 18);
        }
      }
    }

    // 2. Fine millimeter sub-grid lines across entire floor
    ctx.strokeStyle = 'rgba(217, 212, 204, 0.32)';
    ctx.lineWidth = 1;
    const subStep = cellW / 4;
    for (let x = 0; x <= size; x += subStep) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    const subStepY = cellH / 4;
    for (let y = 0; y <= size; y += subStepY) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(size, y);
      ctx.stroke();
    }

    // 3. Cartesian Coordinate Axes + Symmetrical Numerical Markings
    const originX = size * 0.5;
    const originY = size * 0.44; // aligned near Sasha's stance (z ~ 0)

    ctx.strokeStyle = 'rgba(255, 122, 0, 0.42)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, originY);
    ctx.lineTo(size, originY);
    ctx.moveTo(originX, 0);
    ctx.lineTo(originX, size);
    ctx.stroke();

    // Concentric Pi-radial compass rings around Sasha's teaching zone
    for (const [rad, label] of [
      [140, 'r = π/2'],
      [270, 'r = π'],
      [410, 'r = 3π/2'],
    ] as const) {
      ctx.beginPath();
      ctx.arc(originX, originY, rad, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 122, 0, 0.32)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      ctx.fillStyle = 'rgba(232, 101, 0, 0.7)';
      ctx.font = '700 16px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(label, originX, originY - rad - 10);
    }

    // 8 radial angle lines (0°, 45°, 90°, ...)
    ctx.strokeStyle = 'rgba(200, 194, 186, 0.5)';
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(originX + Math.cos(a) * 140, originY + Math.sin(a) * 140);
      ctx.lineTo(originX + Math.cos(a) * 410, originY + Math.sin(a) * 410);
      ctx.stroke();
    }

    // Symmetrical Fibonacci sequence along central perspective axis
    const fib = ['1', '1', '2', '3', '5', '8', '13', '21'];
    ctx.fillStyle = 'rgba(232, 101, 0, 0.68)';
    ctx.font = '700 18px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'center';
    for (let i = 0; i < fib.length; i++) {
      const yPos = originY + 120 + i * 110;
      if (yPos < size - 40) {
        ctx.fillText(`F(${i + 1}) = ${fib[i]}`, originX - 90, yPos);
        ctx.fillText(`F(${i + 1}) = ${fib[i]}`, originX + 90, yPos);
      }
    }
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

/** Soft radial contact shadow texture for grounding Sasha on the floor. */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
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
    grad.addColorStop(0, 'rgba(61, 46, 34, 0.24)');
    grad.addColorStop(0.55, 'rgba(232, 101, 0, 0.08)');
    grad.addColorStop(1, 'rgba(255, 248, 240, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a 2048x1024 mathematical ceiling blueprint texture with
 * repeating coffer grids, golden-ratio subdivisions, and fine numerical sequences.
 */
function createMathematicalCeilingTexture(): THREE.CanvasTexture {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    // Repeating mathematical grid
    ctx.strokeStyle = '#EDE8E1';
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

    // Symmetrical 4x3 coffer bay outlines + inner golden-ratio subdivisions
    const cols = 4;
    const rows = 3;
    const bw = w / cols;
    const bh = h / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = c * bw;
        const by = r * bh;
        ctx.fillStyle =
          (r + c) % 2 === 0 ? 'rgba(255, 248, 240, 0.55)' : 'rgba(255, 255, 255, 0.6)';
        ctx.fillRect(bx + 18, by + 18, bw - 36, bh - 36);

        ctx.strokeStyle = '#D9D4CC';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(bx + 18, by + 18, bw - 36, bh - 36);

        // Symmetrical diagonal & golden-ratio inner frame
        ctx.strokeStyle = 'rgba(255, 177, 94, 0.42)';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(bx + 42, by + 42, bw - 84, bh - 84);

        // Precision corner crosshairs & fine orange architectural markings
        ctx.strokeStyle = 'rgba(232, 101, 0, 0.48)';
        ctx.lineWidth = 1.5;
        for (const [cx, cy] of [
          [bx + 42, by + 42],
          [bx + bw - 42, by + 42],
          [bx + 42, by + bh - 42],
          [bx + bw - 42, by + bh - 42],
        ]) {
          ctx.beginPath();
          ctx.moveTo(cx - 7, cy);
          ctx.lineTo(cx + 7, cy);
          ctx.moveTo(cx, cy - 7);
          ctx.lineTo(cx, cy + 7);
          ctx.stroke();
        }

        // Subtle coordinate crosshair + concentric golden circle in alternating bays
        const midX = bx + bw * 0.5;
        const midY = by + bh * 0.5;
        ctx.strokeStyle = 'rgba(200, 194, 186, 0.42)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + 54, midY);
        ctx.lineTo(bx + bw - 54, midY);
        ctx.moveTo(midX, by + 54);
        ctx.lineTo(midX, by + bh - 54);
        ctx.stroke();

        if ((r + c) % 2 === 0) {
          ctx.beginPath();
          ctx.arc(midX, midY, Math.min(bw, bh) * 0.24, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 177, 94, 0.34)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Fine numerical sequence in each bay
        ctx.fillStyle = 'rgba(130, 118, 106, 0.72)';
        ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        const seq =
          c === 1 || c === 2 ? '1 · 1 · 2 · 3 · 5 · 8 · 13' : '1 · 3 · 3 · 1  (φ)';
        ctx.fillText(seq, midX, by + bh - 56);
      }
    }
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

function createFloorRoughnessTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Satin-finished natural wood classroom flooring roughness (148..198 => ~0.58..0.78)
    ctx.fillStyle = 'rgb(172, 172, 172)';
    ctx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const hash = ((x * 2654435761) ^ (y * 2246822519)) & 255;
        const v = 148 + (hash % 46);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }

    // Plank & tile seam lines slightly rougher for natural surface relief
    ctx.strokeStyle = 'rgb(218, 218, 218)';
    ctx.lineWidth = 2;
    for (let i = 128; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 4);
  tex.needsUpdate = true;
  return tex;
}

function createWallRoughnessTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = 'rgb(222, 222, 222)';
    ctx.fillRect(0, 0, size, size);

    // Deterministic micro-plaster surface variation (no Math.random flicker)
    for (let y = 0; y < size; y += 4) {
      for (let x = 0; x < size; x += 4) {
        const hash = ((x * 73856093) ^ (y * 19349663)) & 255;
        const v = 205 + (hash % 36);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 4, 4);
      }
    }

    // Subtle architectural panel seam lines
    ctx.strokeStyle = 'rgb(185, 185, 185)';
    ctx.lineWidth = 2;
    for (let i = 128; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomEnvironment(): ClassroomEnvHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  const {
    width: roomW,
    height: roomH,
    depth: roomD,
    floorY,
    ceilingY,
    rearZ,
    centerZ,
    midY,
  } = CLASSROOM_LAYOUT.room;

  // Shared Architectural Materials (calibrated PBR roughness & metalness)
  const wainscotMat = new THREE.MeshStandardMaterial({
    color: 0xfff8f0,
    roughness: 0.85,
    metalness: 0.02,
  });
  const whiteTrimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.44,
    metalness: 0.06,
  });
  // Controlled brushed orange metallic trim & structural connectors
  const orangeMetallicMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.3,
    metalness: 0.52,
  });
  const deepMetallicMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.32,
    metalness: 0.54,
  });
  const highlightMetallicMat = new THREE.MeshStandardMaterial({
    color: 0xffb15e,
    roughness: 0.34,
    metalness: 0.42,
  });
  disposables.push(
    wainscotMat,
    whiteTrimMat,
    orangeMetallicMat,
    deepMetallicMat,
    highlightMetallicMat,
  );

  // ── 1. LEVEL 4: Layered Mathematical Classroom Floor ─────────────────────
  // 1a. Recessed grout/subfloor plane (y = -1.61)
  const subfloorMat = new THREE.MeshStandardMaterial({
    color: 0xe6ded4,
    roughness: 0.92,
    metalness: 0.02,
  });
  const subfloorGeo = new THREE.PlaneGeometry(roomW, roomD);
  const subfloor = new THREE.Mesh(subfloorGeo, subfloorMat);
  subfloor.rotation.x = -Math.PI / 2;
  subfloor.position.set(0, floorY - 0.012, centerZ);
  subfloor.receiveShadow = true;
  group.add(subfloor);
  disposables.push(subfloorMat, subfloorGeo);

  // 1b. Main mathematical blueprint floor surface (y = -1.60)
  const floorTex = createMathematicalFloorTexture();
  const floorRoughnessTex = createFloorRoughnessTexture();
  const detailedFloorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    bumpMap: floorTex,
    bumpScale: 0.014,
    roughnessMap: floorRoughnessTex,
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.35,
  });
  const floorGeo = new THREE.PlaneGeometry(roomW, roomD);
  const floor = new THREE.Mesh(floorGeo, detailedFloorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, floorY, centerZ);
  floor.receiveShadow = true;
  group.add(floor);
  disposables.push(floorTex, floorRoughnessTex, detailedFloorMat, floorGeo);

  // 1c. Instanced physical 3D beveled floor tile borders & orange metallic inlays
  const tileCols = 10;
  const tileRows = 8;
  const tileW = roomW / tileCols;
  const tileD = roomD / tileRows;

  // Longitudinal perspective inlay strips (strong foreground-to-board depth)
  const longInlayGeo = new THREE.BoxGeometry(0.032, 0.008, roomD - 0.4);
  const longInlayX = [-4.2, -1.4, 1.4, 4.2];
  for (const ix of longInlayX) {
    const strip = new THREE.Mesh(longInlayGeo, highlightMetallicMat);
    strip.position.set(ix, floorY + 0.003, centerZ);
    strip.receiveShadow = true;
    group.add(strip);
  }
  disposables.push(longInlayGeo);

  // Transverse inlay strips
  const transInlayGeo = new THREE.BoxGeometry(roomW - 0.4, 0.008, 0.032);
  for (const iz of [-3.7, -0.7, 2.3]) {
    const strip = new THREE.Mesh(transInlayGeo, highlightMetallicMat);
    strip.position.set(0, floorY + 0.003, iz);
    strip.receiveShadow = true;
    group.add(strip);
  }
  disposables.push(transInlayGeo);

  // Instanced corner junction medallions at tile intersections (matrix grid)
  const medGeo = new THREE.BoxGeometry(0.09, 0.01, 0.09);
  const medCount = (tileCols - 1) * (tileRows - 1);
  const medInstanced = new THREE.InstancedMesh(medGeo, orangeMetallicMat, medCount);
  const medDummy = new THREE.Object3D();
  let mIdx = 0;
  for (let r = 1; r < tileRows; r++) {
    for (let c = 1; c < tileCols; c++) {
      const mx = -roomW * 0.5 + c * tileW;
      const mz = rearZ + r * tileD;
      medDummy.position.set(mx, floorY + 0.004, mz);
      medDummy.rotation.set(0, Math.PI * 0.25, 0);
      medDummy.scale.set(1, 1, 1);
      medDummy.updateMatrix();
      medInstanced.setMatrixAt(mIdx++, medDummy.matrix);
    }
  }
  medInstanced.instanceMatrix.needsUpdate = true;
  medInstanced.receiveShadow = true;
  group.add(medInstanced);
  disposables.push(medGeo);

  // 1c-2. Instanced physical 3D floor tile joint strips + perimeter border trim
  const jointZGeo = new THREE.BoxGeometry(0.018, 0.003, roomD - 0.16);
  const jointZInst = new THREE.InstancedMesh(jointZGeo, subfloorMat, tileCols - 1);
  for (let c = 1; c < tileCols; c++) {
    const x = -roomW * 0.5 + c * tileW;
    medDummy.position.set(x, floorY + 0.0015, centerZ);
    medDummy.rotation.set(0, 0, 0);
    medDummy.scale.set(1, 1, 1);
    medDummy.updateMatrix();
    jointZInst.setMatrixAt(c - 1, medDummy.matrix);
  }
  jointZInst.instanceMatrix.needsUpdate = true;
  jointZInst.receiveShadow = true;

  const jointXGeo = new THREE.BoxGeometry(roomW - 0.16, 0.003, 0.018);
  const jointXInst = new THREE.InstancedMesh(jointXGeo, subfloorMat, tileRows - 1);
  for (let r = 1; r < tileRows; r++) {
    const z = rearZ + r * tileD;
    medDummy.position.set(0, floorY + 0.0015, z);
    medDummy.rotation.set(0, 0, 0);
    medDummy.scale.set(1, 1, 1);
    medDummy.updateMatrix();
    jointXInst.setMatrixAt(r - 1, medDummy.matrix);
  }
  jointXInst.instanceMatrix.needsUpdate = true;
  jointXInst.receiveShadow = true;

  const borderRearGeo = new THREE.BoxGeometry(roomW, 0.01, 0.14);
  const borderSideGeo = new THREE.BoxGeometry(0.14, 0.01, roomD);
  const borderRear = new THREE.Mesh(borderRearGeo, whiteTrimMat);
  borderRear.position.set(0, floorY + 0.004, rearZ + 0.07);
  borderRear.receiveShadow = true;
  const borderLeft = new THREE.Mesh(borderSideGeo, whiteTrimMat);
  borderLeft.position.set(-roomW * 0.5 + 0.07, floorY + 0.004, centerZ);
  borderLeft.receiveShadow = true;
  const borderRight = new THREE.Mesh(borderSideGeo, whiteTrimMat);
  borderRight.position.set(roomW * 0.5 - 0.07, floorY + 0.004, centerZ);
  borderRight.receiveShadow = true;

  group.add(jointZInst, jointXInst, borderRear, borderLeft, borderRight);
  disposables.push(jointZGeo, jointXGeo, borderRearGeo, borderSideGeo);

  // 1d. Sasha & furniture physical grounding: contact shadows + calibrated stance ring
  const contactTex = createContactShadowTexture();
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
  });
  const contactGeo = new THREE.PlaneGeometry(2.3, 2.3);
  const contactShadow = new THREE.Mesh(contactGeo, contactMat);
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.set(0, floorY + 0.006, 0.0);
  group.add(contactShadow);

  const furnitureContactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const furnitureContactGeo = new THREE.PlaneGeometry(2.6, 2.1);
  const furnitureContact = new THREE.Mesh(furnitureContactGeo, furnitureContactMat);
  furnitureContact.rotation.x = -Math.PI / 2;
  furnitureContact.position.set(2.58, floorY + 0.005, 1.78);
  group.add(furnitureContact);

  const stanceRingGeo = new THREE.RingGeometry(0.86, 0.9, 64);
  const stanceRingMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.35,
    metalness: 0.4,
    side: THREE.DoubleSide,
  });
  const stanceRing = new THREE.Mesh(stanceRingGeo, stanceRingMat);
  stanceRing.rotation.x = -Math.PI / 2;
  stanceRing.position.set(0, floorY + 0.007, 0.0);
  group.add(stanceRing);
  disposables.push(
    contactTex,
    contactMat,
    contactGeo,
    furnitureContactMat,
    furnitureContactGeo,
    stanceRingGeo,
    stanceRingMat,
  );

  // ── 2. LEVEL 5 / PHASE 7: Mathematical Ceiling Architecture ──────────────
  const ceilingTex = createMathematicalCeilingTexture();
  const wallRoughnessTex = createWallRoughnessTexture();
  const detailedCeilingMat = new THREE.MeshStandardMaterial({
    map: ceilingTex,
    bumpMap: ceilingTex,
    bumpScale: 0.008,
    roughnessMap: wallRoughnessTex,
    roughness: 0.88,
    metalness: 0.02,
  });
  const ceilingGeo = new THREE.PlaneGeometry(roomW, roomD);
  const ceiling = new THREE.Mesh(ceilingGeo, detailedCeilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, ceilingY, centerZ);
  group.add(ceiling);
  disposables.push(ceilingTex, wallRoughnessTex, detailedCeilingMat, ceilingGeo);

  // Coffered transverse & longitudinal architectural beams
  const transBeamGeo = new THREE.BoxGeometry(roomW - 0.1, 0.18, 0.24);
  const longBeamGeo = new THREE.BoxGeometry(0.22, 0.16, roomD - 0.1);
  const channelGeo = new THREE.BoxGeometry(roomW - 0.4, 0.035, 0.07);
  const longChannelGeo = new THREE.BoxGeometry(0.06, 0.035, roomD - 0.4);

  for (const bz of [-3.4, -0.8, 1.8]) {
    const beam = new THREE.Mesh(transBeamGeo, wainscotMat);
    beam.position.set(0, ceilingY - 0.09, bz);
    const channel = new THREE.Mesh(channelGeo, orangeMetallicMat);
    channel.position.set(0, ceilingY - 0.185, bz);
    group.add(beam, channel);
  }
  for (const bx of [-3.5, 0, 3.5]) {
    const lBeam = new THREE.Mesh(longBeamGeo, wainscotMat);
    lBeam.position.set(bx, ceilingY - 0.08, centerZ);
    const lChannel = new THREE.Mesh(longChannelGeo, highlightMetallicMat);
    lChannel.position.set(bx, ceilingY - 0.165, centerZ);
    group.add(lBeam, lChannel);
  }
  disposables.push(transBeamGeo, longBeamGeo, channelGeo, longChannelGeo);

  // Instanced thin geometric support struts across ceiling bays
  const strutGeo = new THREE.BoxGeometry(0.035, 0.06, 2.3);
  const strutCols = [-5.25, -1.75, 1.75, 5.25];
  const strutRows = [-2.1, 0.5, 3.1];
  const strutInstanced = new THREE.InstancedMesh(
    strutGeo,
    highlightMetallicMat,
    strutCols.length * strutRows.length * 2,
  );
  const sDummy = new THREE.Object3D();
  let sIdx = 0;
  for (const sx of strutCols) {
    for (const sz of strutRows) {
      for (const offset of [-0.65, 0.65]) {
        sDummy.position.set(sx + offset, ceilingY - 0.04, sz);
        sDummy.rotation.set(0, 0, 0);
        sDummy.scale.set(1, 1, 1);
        sDummy.updateMatrix();
        strutInstanced.setMatrixAt(sIdx++, sDummy.matrix);
      }
    }
  }
  strutInstanced.instanceMatrix.needsUpdate = true;
  group.add(strutInstanced);
  disposables.push(strutGeo);

  // Integrated restrained warm-white linear ceiling light fixtures + subtle orange end-caps
  const fixtureHousingGeo = new THREE.BoxGeometry(2.3, 0.05, 0.24);
  const diffuserMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf9,
    emissive: 0xfff6ea,
    emissiveIntensity: 0.24,
    roughness: 0.38,
    metalness: 0.05,
  });
  const diffuserGeo = new THREE.BoxGeometry(2.1, 0.025, 0.16);
  const fixtureCapGeo = new THREE.BoxGeometry(0.06, 0.056, 0.26);
  const fixtureCapInst = new THREE.InstancedMesh(fixtureCapGeo, orangeMetallicMat, 8);
  let fcIdx = 0;
  for (const lx of [-1.75, 1.75]) {
    for (const lz of [-2.1, 0.5]) {
      const housing = new THREE.Mesh(fixtureHousingGeo, whiteTrimMat);
      housing.position.set(lx, ceilingY - 0.03, lz);
      const diffuser = new THREE.Mesh(diffuserGeo, diffuserMat);
      diffuser.position.set(lx, ceilingY - 0.055, lz);
      group.add(housing, diffuser);

      for (const side of [-1, 1]) {
        sDummy.position.set(lx + side * 1.15, ceilingY - 0.03, lz);
        sDummy.rotation.set(0, 0, 0);
        sDummy.scale.set(1, 1, 1);
        sDummy.updateMatrix();
        fixtureCapInst.setMatrixAt(fcIdx++, sDummy.matrix);
      }
    }
  }
  fixtureCapInst.instanceMatrix.needsUpdate = true;
  group.add(fixtureCapInst);
  disposables.push(fixtureHousingGeo, diffuserMat, diffuserGeo, fixtureCapGeo);

  // Instanced recessed coffer bay perimeter rails (12 bays x 2 transverse rails = 24)
  const cofferRailGeo = new THREE.BoxGeometry(2.6, 0.035, 0.045);
  const cofferRailInst = new THREE.InstancedMesh(cofferRailGeo, whiteTrimMat, 24);
  let crIdx = 0;
  for (const sx of strutCols) {
    for (const sz of strutRows) {
      for (const dz of [-0.95, 0.95]) {
        sDummy.position.set(sx, ceilingY - 0.022, sz + dz);
        sDummy.rotation.set(0, 0, 0);
        sDummy.scale.set(1, 1, 1);
        sDummy.updateMatrix();
        cofferRailInst.setMatrixAt(crIdx++, sDummy.matrix);
      }
    }
  }
  cofferRailInst.instanceMatrix.needsUpdate = true;
  group.add(cofferRailInst);
  disposables.push(cofferRailGeo);

  // Instanced structural beam-to-wall end corbel brackets (6 side + 3 rear = 9)
  const corbelGeo = new THREE.BoxGeometry(0.28, 0.22, 0.28);
  const corbelInst = new THREE.InstancedMesh(corbelGeo, deepMetallicMat, 9);
  let cbIdx = 0;
  for (const bz of [-3.4, -0.8, 1.8]) {
    for (const sign of [-1, 1]) {
      sDummy.position.set(sign * (roomW * 0.5 - 0.14), ceilingY - 0.16, bz);
      sDummy.rotation.set(0, 0, 0);
      sDummy.scale.set(1, 1, 1);
      sDummy.updateMatrix();
      corbelInst.setMatrixAt(cbIdx++, sDummy.matrix);
    }
  }
  for (const bx of [-3.5, 0, 3.5]) {
    sDummy.position.set(bx, ceilingY - 0.16, rearZ + 0.14);
    sDummy.rotation.set(0, 0, 0);
    sDummy.scale.set(1, 1, 1);
    sDummy.updateMatrix();
    corbelInst.setMatrixAt(cbIdx++, sDummy.matrix);
  }
  corbelInst.instanceMatrix.needsUpdate = true;
  group.add(corbelInst);
  disposables.push(corbelGeo);

  // ── 3. LEVEL 3: Detailed Mathematical Classroom Walls ────────────────────
  const rearWallTex = createMathematicalWallTexture('rear');
  const sideWallTex = createMathematicalWallTexture('left');

  const rearWallMat = new THREE.MeshStandardMaterial({
    map: rearWallTex,
    bumpMap: rearWallTex,
    bumpScale: 0.013,
    roughnessMap: wallRoughnessTex,
    roughness: 0.93,
    metalness: 0.01,
  });
  const sideWallMat = new THREE.MeshStandardMaterial({
    map: sideWallTex,
    bumpMap: sideWallTex,
    bumpScale: 0.013,
    roughnessMap: wallRoughnessTex,
    roughness: 0.93,
    metalness: 0.01,
  });
  disposables.push(rearWallTex, sideWallTex, rearWallMat, sideWallMat);

  // Base wall planes with etched mathematical textures
  const rearGeo = new THREE.PlaneGeometry(roomW, roomH);
  const rearWall = new THREE.Mesh(rearGeo, rearWallMat);
  rearWall.position.set(0, midY, rearZ);
  rearWall.receiveShadow = true;
  group.add(rearWall);
  disposables.push(rearGeo);

  const sideGeo = new THREE.PlaneGeometry(roomD, roomH);

  // Left wall with genuine architectural window opening centered at world (-7, 1.95, -4.05)
  // Local +X on leftWall (rotation.y = +PI/2) maps to (centerZ - worldZ)
  const leftShape = new THREE.Shape();
  leftShape.moveTo(-roomD * 0.5, -roomH * 0.5);
  leftShape.lineTo(roomD * 0.5, -roomH * 0.5);
  leftShape.lineTo(roomD * 0.5, roomH * 0.5);
  leftShape.lineTo(-roomD * 0.5, roomH * 0.5);
  leftShape.closePath();

  const winHole = new THREE.Path();
  const wx0 = centerZ - -3.15; // 3.95
  const wx1 = centerZ - -4.95; // 5.75
  const wy0 = 0.775 - midY; // -1.025
  const wy1 = 3.125 - midY; // 1.325
  winHole.moveTo(wx0, wy0);
  winHole.lineTo(wx1, wy0);
  winHole.lineTo(wx1, wy1);
  winHole.lineTo(wx0, wy1);
  winHole.closePath();
  leftShape.holes.push(winHole);

  const leftWallGeo = new THREE.ShapeGeometry(leftShape);
  const uvAttr = leftWallGeo.attributes.uv;
  const posAttr = leftWallGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i);
    const ly = posAttr.getY(i);
    uvAttr.setXY(i, (lx + roomD * 0.5) / roomD, (ly + roomH * 0.5) / roomH);
  }
  uvAttr.needsUpdate = true;

  const leftWall = new THREE.Mesh(leftWallGeo, sideWallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-roomW * 0.5, midY, centerZ);
  leftWall.receiveShadow = true;

  const rightWall = new THREE.Mesh(sideGeo, sideWallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(roomW * 0.5, midY, centerZ);
  rightWall.receiveShadow = true;
  group.add(leftWall, rightWall);
  disposables.push(sideGeo, leftWallGeo);

  // Architectural Vertical Light-Oak Wooden Beams & Baseboards
  const beamCanvas = document.createElement('canvas');
  beamCanvas.width = 256;
  beamCanvas.height = 512;
  const bCtx = beamCanvas.getContext('2d');
  if (bCtx) {
    bCtx.fillStyle = '#CFA578';
    bCtx.fillRect(0, 0, 256, 512);
    for (let x = 0; x < 256; x += 3) {
      const wave = Math.sin(x * 0.18) * 0.5 + Math.cos(x * 0.06) * 0.5;
      bCtx.fillStyle =
        wave > 0
          ? `rgba(128, 84, 44, ${0.07 + Math.abs(wave) * 0.08})`
          : `rgba(244, 218, 184, ${0.06 + Math.abs(wave) * 0.07})`;
      bCtx.fillRect(x, 0, 2, 512);
    }
  }
  const oakBeamTex = new THREE.CanvasTexture(beamCanvas);
  oakBeamTex.colorSpace = THREE.SRGBColorSpace;
  oakBeamTex.wrapS = THREE.RepeatWrapping;
  oakBeamTex.wrapT = THREE.RepeatWrapping;
  const oakBeamMat = new THREE.MeshStandardMaterial({
    map: oakBeamTex,
    bumpMap: oakBeamTex,
    bumpScale: 0.008,
    roughness: 0.66,
    metalness: 0.02,
  });
  disposables.push(oakBeamTex, oakBeamMat);

  // ── Multi-Layer Architectural Relief: Pilasters, Recessed Frames & Trim ──
  const wainscotH = 1.15;
  const rearWainscotGeo = new THREE.BoxGeometry(roomW, wainscotH, 0.06);
  const rearWainscot = new THREE.Mesh(rearWainscotGeo, wainscotMat);
  rearWainscot.position.set(0, floorY + wainscotH * 0.5, rearZ + 0.03);
  rearWainscot.receiveShadow = true;

  const rearRailGeo = new THREE.BoxGeometry(roomW, 0.075, 0.1);
  const rearRail = new THREE.Mesh(rearRailGeo, orangeMetallicMat);
  rearRail.position.set(0, floorY + wainscotH, rearZ + 0.05);

  const rearBaseGeo = new THREE.BoxGeometry(roomW, 0.11, 0.08);
  const rearBase = new THREE.Mesh(rearBaseGeo, oakBeamMat);
  rearBase.position.set(0, floorY + 0.055, rearZ + 0.04);

  const crownGeo = new THREE.BoxGeometry(roomW, 0.12, 0.12);
  const rearCrown = new THREE.Mesh(crownGeo, whiteTrimMat);
  rearCrown.position.set(0, ceilingY - 0.06, rearZ + 0.06);

  // Horizontal light-oak front-wall header beam tying vertical oak beams together
  const rearHeaderBeamGeo = new THREE.BoxGeometry(roomW, 0.16, 0.2);
  const rearHeaderBeam = new THREE.Mesh(rearHeaderBeamGeo, oakBeamMat);
  rearHeaderBeam.position.set(0, ceilingY - 0.18, rearZ + 0.1);
  rearHeaderBeam.castShadow = true;
  rearHeaderBeam.receiveShadow = true;
  group.add(rearWainscot, rearRail, rearBase, rearCrown, rearHeaderBeam);

  const sideWainscotGeo = new THREE.BoxGeometry(0.06, wainscotH, roomD);
  const sideRailGeo = new THREE.BoxGeometry(0.1, 0.075, roomD);
  const sideBaseGeo = new THREE.BoxGeometry(0.08, 0.11, roomD);
  const sideCrownGeo = new THREE.BoxGeometry(0.12, 0.12, roomD);

  for (const sign of [-1, 1]) {
    const sw = new THREE.Mesh(sideWainscotGeo, wainscotMat);
    sw.position.set(sign * (roomW * 0.5 - 0.03), floorY + wainscotH * 0.5, centerZ);
    sw.receiveShadow = true;

    const sr = new THREE.Mesh(sideRailGeo, orangeMetallicMat);
    sr.position.set(sign * (roomW * 0.5 - 0.05), floorY + wainscotH, centerZ);

    const sb = new THREE.Mesh(sideBaseGeo, oakBeamMat);
    sb.position.set(sign * (roomW * 0.5 - 0.04), floorY + 0.055, centerZ);

    const sc = new THREE.Mesh(sideCrownGeo, whiteTrimMat);
    sc.position.set(sign * (roomW * 0.5 - 0.06), ceilingY - 0.06, centerZ);

    group.add(sw, sr, sb, sc);
  }
  disposables.push(
    rearWainscotGeo,
    rearRailGeo,
    rearBaseGeo,
    crownGeo,
    rearHeaderBeamGeo,
    sideWainscotGeo,
    sideRailGeo,
    sideBaseGeo,
    sideCrownGeo,
  );

  const pilasterGeo = new THREE.BoxGeometry(0.24, roomH, 0.2);
  const pilasterTrimGeo = new THREE.BoxGeometry(0.04, roomH - 0.2, 0.215);
  const connectorGeo = new THREE.BoxGeometry(0.28, 0.16, 0.24);

  const pilasterInst = new THREE.InstancedMesh(pilasterGeo, oakBeamMat, 10);
  pilasterInst.castShadow = true;
  pilasterInst.receiveShadow = true;
  const pTrimInst = new THREE.InstancedMesh(pilasterTrimGeo, orangeMetallicMat, 10);
  const connInst = new THREE.InstancedMesh(connectorGeo, deepMetallicMat, 14);
  const pDummy = new THREE.Object3D();
  let pilIdx = 0;
  let cIdx = 0;

  for (const px of [-6.88, -3.55, 3.55, 6.88]) {
    pDummy.rotation.set(0, 0, 0);
    pDummy.position.set(px, midY, rearZ + 0.1);
    pDummy.updateMatrix();
    pilasterInst.setMatrixAt(pilIdx, pDummy.matrix);

    pDummy.position.set(px, midY, rearZ + 0.1075);
    pDummy.updateMatrix();
    pTrimInst.setMatrixAt(pilIdx++, pDummy.matrix);

    pDummy.position.set(px, ceilingY - 0.24, rearZ + 0.12);
    pDummy.updateMatrix();
    connInst.setMatrixAt(cIdx++, pDummy.matrix);

    pDummy.position.set(px, floorY + wainscotH, rearZ + 0.12);
    pDummy.updateMatrix();
    connInst.setMatrixAt(cIdx++, pDummy.matrix);
  }

  for (const pz of [-2.4, 0.8, 4.0]) {
    for (const sign of [-1, 1]) {
      pDummy.rotation.set(0, Math.PI * 0.5, 0);
      pDummy.position.set(sign * (roomW * 0.5 - 0.1), midY, pz);
      pDummy.updateMatrix();
      pilasterInst.setMatrixAt(pilIdx, pDummy.matrix);

      pDummy.position.set(sign * (roomW * 0.5 - 0.1075), midY, pz);
      pDummy.updateMatrix();
      pTrimInst.setMatrixAt(pilIdx++, pDummy.matrix);

      pDummy.position.set(sign * (roomW * 0.5 - 0.12), floorY + wainscotH, pz);
      pDummy.updateMatrix();
      connInst.setMatrixAt(cIdx++, pDummy.matrix);
    }
  }
  pilasterInst.instanceMatrix.needsUpdate = true;
  pTrimInst.instanceMatrix.needsUpdate = true;
  connInst.instanceMatrix.needsUpdate = true;
  group.add(pilasterInst, pTrimInst, connInst);
  disposables.push(pilasterGeo, pilasterTrimGeo, connectorGeo);

  // ── Instanced Geometric Subdivisions, Recessed Panel Frames & Pins ───────
  // Repeating vertical mathematical divider ribs along wainscoting & upper frieze
  const subRibGeo = new THREE.BoxGeometry(0.035, 0.68, 0.04);
  const rearRibCount = 21;
  const sideRibCount = 15;
  const totalRibs = rearRibCount + sideRibCount * 2;
  const ribInstanced = new THREE.InstancedMesh(
    subRibGeo,
    highlightMetallicMat,
    totalRibs,
  );
  const dummy = new THREE.Object3D();
  let rIdx = 0;

  // Rear wainscoting Fibonacci-spaced / harmonic ribs
  for (let i = 0; i < rearRibCount; i++) {
    const x = -6.2 + (i / (rearRibCount - 1)) * 12.4;
    dummy.position.set(x, floorY + 0.58, rearZ + 0.075);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(i % 4 === 0 ? 1.5 : 1.0, 1.0, 1.0);
    dummy.updateMatrix();
    ribInstanced.setMatrixAt(rIdx++, dummy.matrix);
  }
  // Left & Right wainscoting ribs
  for (const sign of [-1, 1]) {
    for (let i = 0; i < sideRibCount; i++) {
      const z = -4.2 + (i / (sideRibCount - 1)) * 9.6;
      dummy.position.set(sign * (roomW * 0.5 - 0.075), floorY + 0.58, z);
      dummy.rotation.set(0, Math.PI * 0.5, 0);
      dummy.scale.set(i % 3 === 0 ? 1.5 : 1.0, 1.0, 1.0);
      dummy.updateMatrix();
      ribInstanced.setMatrixAt(rIdx++, dummy.matrix);
    }
  }
  ribInstanced.instanceMatrix.needsUpdate = true;
  group.add(ribInstanced);
  disposables.push(subRibGeo);

  // Architectural bay coordinate anchors (used for wainscoting panels below)
  const rearBayX = [-5.22, 5.22];
  const sideBayZ = [-3.95, -0.8, 2.4];

  // Instanced structural micro-pins along the upper wall frieze
  const pinGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.05, 6);
  const pinCount = 24;
  const pinInstanced = new THREE.InstancedMesh(pinGeo, deepMetallicMat, pinCount);
  let pIdx = 0;
  for (let i = 0; i < 12; i++) {
    const x = -5.8 + (i / 11) * 11.6;
    dummy.position.set(x, 4.45, rearZ + 0.03);
    dummy.rotation.set(Math.PI * 0.5, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pinInstanced.setMatrixAt(pIdx++, dummy.matrix);
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const z = -4.0 + (i / 5) * 7.6;
      dummy.position.set(sign * (roomW * 0.5 - 0.03), 4.45, z);
      dummy.rotation.set(0, 0, Math.PI * 0.5);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pinInstanced.setMatrixAt(pIdx++, dummy.matrix);
    }
  }
  pinInstanced.instanceMatrix.needsUpdate = true;
  group.add(pinInstanced);
  disposables.push(pinGeo);

  // Instanced ceiling beam intersection gussets
  const gussetGeo = new THREE.BoxGeometry(0.32, 0.06, 0.32);
  const gussetInstanced = new THREE.InstancedMesh(gussetGeo, deepMetallicMat, 9);
  let gIdx = 0;
  for (const bx of [-3.5, 0, 3.5]) {
    for (const bz of [-3.4, -0.8, 1.8]) {
      dummy.position.set(bx, ceilingY - 0.175, bz);
      dummy.rotation.set(0, Math.PI * 0.25, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      gussetInstanced.setMatrixAt(gIdx++, dummy.matrix);
    }
  }
  gussetInstanced.instanceMatrix.needsUpdate = true;
  group.add(gussetInstanced);
  disposables.push(gussetGeo);

  // Instanced floor coordinate tick markers along longitudinal inlays
  const tickGeo = new THREE.BoxGeometry(0.11, 0.008, 0.025);
  const tickInstanced = new THREE.InstancedMesh(tickGeo, orangeMetallicMat, 32);
  let tIdx = 0;
  for (const ix of [-4.2, -1.4, 1.4, 4.2]) {
    for (let i = 0; i < 8; i++) {
      const z = -4.3 + (i / 7) * 8.4;
      dummy.position.set(ix, floorY + 0.005, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      tickInstanced.setMatrixAt(tIdx++, dummy.matrix);
    }
  }
  tickInstanced.instanceMatrix.needsUpdate = true;
  group.add(tickInstanced);
  disposables.push(tickGeo);

  // Instanced radial π/6 degree ticks around Sasha's floor stance ring
  const radialTickGeo = new THREE.BoxGeometry(0.024, 0.006, 0.085);
  const radialTickInst = new THREE.InstancedMesh(radialTickGeo, highlightMetallicMat, 12);
  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const r = 1.12;
    dummy.position.set(Math.cos(angle) * r, floorY + 0.004, -1.1 + Math.sin(angle) * r);
    dummy.rotation.set(0, -angle + Math.PI * 0.5, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    radialTickInst.setMatrixAt(i, dummy.matrix);
  }
  radialTickInst.instanceMatrix.needsUpdate = true;
  group.add(radialTickInst);
  disposables.push(radialTickGeo);

  // Instanced coffer bay center medallions on ceiling (12 bays)
  const cofferMedGeo = new THREE.BoxGeometry(0.24, 0.03, 0.24);
  const cofferMedInst = new THREE.InstancedMesh(cofferMedGeo, orangeMetallicMat, 12);
  let cmIdx = 0;
  for (const sx of strutCols) {
    for (const sz of strutRows) {
      dummy.position.set(sx, ceilingY - 0.02, sz);
      dummy.rotation.set(0, Math.PI * 0.25, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      cofferMedInst.setMatrixAt(cmIdx++, dummy.matrix);
    }
  }
  cofferMedInst.instanceMatrix.needsUpdate = true;
  group.add(cofferMedInst);
  disposables.push(cofferMedGeo);

  // Instanced wainscot rail coordinate plaques along rear & side walls
  const plaqueGeo = new THREE.BoxGeometry(0.16, 0.045, 0.025);
  const plaqueInst = new THREE.InstancedMesh(plaqueGeo, whiteTrimMat, 16);
  let plIdx = 0;
  for (let i = 0; i < 8; i++) {
    const x = -5.6 + (i / 7) * 11.2;
    dummy.position.set(x, floorY + wainscotH, rearZ + 0.105);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    plaqueInst.setMatrixAt(plIdx++, dummy.matrix);
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = -3.4 + (i / 3) * 6.8;
      dummy.position.set(sign * (roomW * 0.5 - 0.105), floorY + wainscotH, z);
      dummy.rotation.set(0, Math.PI * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      plaqueInst.setMatrixAt(plIdx++, dummy.matrix);
    }
  }
  plaqueInst.instanceMatrix.needsUpdate = true;
  group.add(plaqueInst);
  disposables.push(plaqueGeo);

  // ── Phase 5: Advanced Wall Architectural Relief ──────────────────────────
  // 1. Instanced recessed wainscot architectural panel trim (2 rear outer + 6 side = 8)
  const wainscotPanelGeo = new THREE.BoxGeometry(2.15, 0.52, 0.03);
  const wainscotPanelInst = new THREE.InstancedMesh(wainscotPanelGeo, whiteTrimMat, 8);
  let wpIdx = 0;
  for (const bx of rearBayX) {
    dummy.position.set(bx, floorY + 0.58, rearZ + 0.068);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    wainscotPanelInst.setMatrixAt(wpIdx++, dummy.matrix);
  }
  for (const sign of [-1, 1]) {
    for (const bz of sideBayZ) {
      dummy.position.set(sign * (roomW * 0.5 - 0.068), floorY + 0.58, bz);
      dummy.rotation.set(0, Math.PI * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      wainscotPanelInst.setMatrixAt(wpIdx++, dummy.matrix);
    }
  }
  wainscotPanelInst.instanceMatrix.needsUpdate = true;
  group.add(wainscotPanelInst);
  disposables.push(wainscotPanelGeo);

  // 4. Instanced crown molding dentil brackets (14 rear + 20 side = 34)
  const dentilGeo = new THREE.BoxGeometry(0.08, 0.07, 0.08);
  const dentilInst = new THREE.InstancedMesh(dentilGeo, highlightMetallicMat, 34);
  let dIdx = 0;
  for (let i = 0; i < 14; i++) {
    const x = -6.5 + (i / 13) * 13.0;
    dummy.position.set(x, ceilingY - 0.145, rearZ + 0.055);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    dentilInst.setMatrixAt(dIdx++, dummy.matrix);
  }
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const z = -4.5 + (i / 9) * 9.0;
      dummy.position.set(sign * (roomW * 0.5 - 0.055), ceilingY - 0.145, z);
      dummy.rotation.set(0, Math.PI * 0.5, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      dentilInst.setMatrixAt(dIdx++, dummy.matrix);
    }
  }
  dentilInst.instanceMatrix.needsUpdate = true;
  group.add(dentilInst);
  disposables.push(dentilGeo);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
