/**
 * ClassroomPlants (Phase 4 — Realistic Classroom Indoor Plants)
 *
 * Two grounded indoor plants placed at the validated Phase 1 positions:
 *   1. Tall corner planter near the left-side window: [-6.25, -1.6, -4.55]
 *   2. Medium rear-right corner planter: [5.65, -1.6, -4.55]
 *
 * Built with tapered warm-white ceramic pots (with restrained orange rim
 * accents, inner wall thickness, dark soil, and soft contact shadows),
 * arched organic stems, and opaque shaped leaves in 3 muted natural greens.
 * No leaf animation yet (Phase 4 focuses on geometry & material quality).
 */
import * as THREE from 'three';

export interface ClassroomPlantsHandle {
  group: THREE.Group;
  /** Animated foliage stem groups exposed for cursor-triggered organic sway. */
  foliageGroups: THREE.Group[];
  /** Invisible interaction volumes for cursor/tap breeze detection. */
  hitTargets: THREE.Mesh[];
  triggerBreeze: (plantIndex: number, strength?: number) => void;
  update: (time: number, dt: number, reducedMotion: boolean) => void;
  dispose: () => void;
}

function createLeafGeometry(
  length: number,
  width: number,
  waveAmp = 0.018,
  droop = 0.22,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(
    width * 0.42,
    length * 0.14,
    width * 0.68,
    length * 0.48,
    width * 0.34,
    length * 0.8,
  );
  shape.bezierCurveTo(
    width * 0.18,
    length * 0.92,
    width * 0.06,
    length * 0.98,
    0,
    length,
  );
  shape.bezierCurveTo(
    -width * 0.06,
    length * 0.98,
    -width * 0.18,
    length * 0.92,
    -width * 0.34,
    length * 0.8,
  );
  shape.bezierCurveTo(-width * 0.68, length * 0.48, -width * 0.42, length * 0.14, 0, 0);

  const geo = new THREE.ShapeGeometry(shape, 7);
  // Natural midrib V-fold, longitudinal arch + tip droop, and gentle margin wave
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const t = Math.min(1, Math.max(0, y / length));
    const normX = Math.abs(x) / Math.max(0.01, width * 0.5);
    const archZ = Math.sin(t * Math.PI * 0.88) * length * 0.13 - t * t * length * droop;
    const midribV = normX * length * 0.065 * Math.sin(t * Math.PI);
    const marginWave = Math.sin(t * Math.PI * 3.0) * waveAmp * normX;
    pos.setZ(i, archZ + midribV + marginWave);
  }
  geo.computeVertexNormals();
  return geo;
}

function createLeafTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Base-to-tip botanical color gradient (darker petiole base -> brighter sunlit blade)
    const grad = ctx.createLinearGradient(0, size, 0, 0);
    grad.addColorStop(0, '#5A7F54');
    grad.addColorStop(0.45, '#78A36D');
    grad.addColorStop(0.85, '#8CB87C');
    grad.addColorStop(1, '#9CC58A');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle central midrib
    ctx.strokeStyle = 'rgba(218, 236, 192, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(size * 0.5, size);
    ctx.lineTo(size * 0.5, 6);
    ctx.stroke();

    // Fine lateral feather veins
    ctx.strokeStyle = 'rgba(205, 228, 180, 0.24)';
    ctx.lineWidth = 1.5;
    for (let y = size - 16; y >= 18; y -= 14) {
      const span = size * (0.34 * Math.sin((y / size) * Math.PI * 0.9 + 0.15));
      ctx.beginPath();
      ctx.moveTo(size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.5 + span * 0.5, y - 5, size * 0.5 + span, y - 12);
      ctx.moveTo(size * 0.5, y);
      ctx.quadraticCurveTo(size * 0.5 - span * 0.5, y - 5, size * 0.5 - span, y - 12);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSculptedPotGeometry(
  topR: number,
  botR: number,
  height: number,
): THREE.LatheGeometry {
  const wallT = 0.022;
  const footH = 0.022;
  const midR = botR + (topR - botR) * 0.62;
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(botR * 0.94, 0),
    new THREE.Vector2(botR, footH),
    new THREE.Vector2(botR * 0.98, footH + 0.014),
    new THREE.Vector2(midR, height * 0.54),
    new THREE.Vector2(topR * 0.97, height - 0.055),
    new THREE.Vector2(topR * 0.94, height - 0.045), // shadow groove under lip
    new THREE.Vector2(topR + 0.012, height - 0.022),
    new THREE.Vector2(topR + 0.008, height),
    new THREE.Vector2(topR - wallT, height),
    new THREE.Vector2(topR - wallT, height - 0.06),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.08,
      size * 0.5,
      size * 0.5,
      size * 0.5,
    );
    grad.addColorStop(0, 'rgba(38, 28, 20, 0.34)');
    grad.addColorStop(0.55, 'rgba(38, 28, 20, 0.14)');
    grad.addColorStop(1, 'rgba(38, 28, 20, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomPlants(): ClassroomPlantsHandle {
  const group = new THREE.Group();
  const foliageGroups: THREE.Group[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const hitTargets: THREE.Mesh[] = [];
  const leafNodes: Array<
    Array<{ mesh: THREE.Mesh; baseRotX: number; baseRotZ: number; phase: number }>
  > = [];
  const breezeEnergy = [0, 0];
  const hitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  disposables.push(hitMat);

  const potMat = new THREE.MeshStandardMaterial({
    color: 0xfff8f0,
    roughness: 0.64,
    metalness: 0.02,
  });
  const potRimMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.45,
    metalness: 0.05,
  });
  const orangeBandMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.36,
    metalness: 0.32,
  });
  const soilMat = new THREE.MeshStandardMaterial({
    color: 0x3b2f26,
    roughness: 0.94,
    metalness: 0.0,
  });
  const stemMat = new THREE.MeshStandardMaterial({
    color: 0x4b6a46,
    roughness: 0.68,
    metalness: 0.02,
  });
  const leafTex = createLeafTexture();
  const leafMats = [
    new THREE.MeshStandardMaterial({
      color: 0x82ae76,
      map: leafTex,
      roughness: 0.48,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      color: 0x9ac486,
      map: leafTex,
      roughness: 0.44,
      metalness: 0.02,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      color: 0x6b9464,
      map: leafTex,
      roughness: 0.66,
      metalness: 0.01,
      side: THREE.DoubleSide,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xaad08f,
      map: leafTex,
      roughness: 0.55,
      metalness: 0.01,
      side: THREE.DoubleSide,
    }),
  ];

  const shadowTex = createContactShadowTexture();
  const shadowMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const matureLeafGeo = createLeafGeometry(0.43, 0.25, 0.018, 0.24);
  const youngLeafGeo = createLeafGeometry(0.32, 0.16, 0.012, 0.15);

  disposables.push(
    potMat,
    potRimMat,
    orangeBandMat,
    soilMat,
    stemMat,
    leafTex,
    ...leafMats,
    shadowTex,
    shadowMat,
    matureLeafGeo,
    youngLeafGeo,
  );

  const plantSpecs: Array<{
    pos: [number, number, number];
    potH: number;
    potTopR: number;
    potBotR: number;
    stemCount: number;
    stemHeight: number;
    spread: number;
    leafScale: number;
  }> = [
    // Plant 1: Tall lush floor planter near the left-side window
    {
      pos: [-6.25, -1.6, -4.55],
      potH: 0.52,
      potTopR: 0.25,
      potBotR: 0.17,
      stemCount: 11,
      stemHeight: 1.08,
      spread: 0.3,
      leafScale: 1.05,
    },
    // Plant 2: Medium rear-right corner planter (clear of bookshelf & NoticeBoard)
    {
      pos: [5.65, -1.6, -4.55],
      potH: 0.42,
      potTopR: 0.21,
      potBotR: 0.15,
      stemCount: 9,
      stemHeight: 0.78,
      spread: 0.25,
      leafScale: 0.85,
    },
  ];

  plantSpecs.forEach((spec, pIdx) => {
    const plantRoot = new THREE.Group();
    plantRoot.position.set(...spec.pos);

    // Contact shadow on classroom floor
    const shadowGeo = new THREE.PlaneGeometry(spec.potBotR * 4.8, spec.potBotR * 4.8);
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.004;
    plantRoot.add(shadow);
    disposables.push(shadowGeo);

    // Sculpted ceramic pot body (LatheGeometry with foot ring, tapered belly, and lip)
    const potGeo = createSculptedPotGeometry(spec.potTopR, spec.potBotR, spec.potH);
    const pot = new THREE.Mesh(potGeo, potMat);
    pot.castShadow = true;
    pot.receiveShadow = true;

    // Restrained orange architectural collar band recessed just under the pot lip
    const bandGeo = new THREE.CylinderGeometry(
      spec.potTopR * 0.96,
      spec.potTopR * 0.945,
      0.026,
      28,
    );
    const band = new THREE.Mesh(bandGeo, orangeBandMat);
    band.position.y = spec.potH - 0.052;

    // Recessed dark soil disc inside pot
    const soilGeo = new THREE.CylinderGeometry(
      spec.potTopR - 0.024,
      spec.potTopR - 0.024,
      0.03,
      22,
    );
    const soil = new THREE.Mesh(soilGeo, soilMat);
    soil.position.y = spec.potH - 0.045;

    plantRoot.add(pot, band, soil);
    disposables.push(potGeo, bandGeo, soilGeo);

    // Layered organic stems, mid-stem foliage, and young inner shoots
    const foliage = new THREE.Group();
    foliage.position.y = spec.potH - 0.038;
    const plantLeafList: Array<{
      mesh: THREE.Mesh;
      baseRotX: number;
      baseRotZ: number;
      phase: number;
    }> = [];

    const totalStems = spec.stemCount + 3;
    for (let i = 0; i < totalStems; i++) {
      const isInnerShoot = i >= spec.stemCount;
      const goldenAngle = i * 2.39996 + pIdx * 0.7;
      const tierRatio = isInnerShoot
        ? 0.15 + (i - spec.stemCount) * 0.12
        : i / Math.max(1, spec.stemCount - 1);
      const height = isInnerShoot
        ? spec.stemHeight * (0.52 + (i - spec.stemCount) * 0.14)
        : spec.stemHeight * (0.45 + 0.55 * (1 - tierRatio * 0.52));
      const radialOut = isInnerShoot
        ? spec.spread * 0.24
        : spec.spread * (0.38 + 0.68 * tierRatio);

      const dirX = Math.cos(goldenAngle);
      const dirZ = Math.sin(goldenAngle);
      const baseR = 0.04 * (0.25 + tierRatio * 0.75);

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(dirX * baseR, 0, dirZ * baseR),
        new THREE.Vector3(
          dirX * (baseR + radialOut * 0.28),
          height * 0.42,
          dirZ * (baseR + radialOut * 0.28),
        ),
        new THREE.Vector3(
          dirX * (baseR + radialOut * 0.74),
          height * 0.82,
          dirZ * (baseR + radialOut * 0.74),
        ),
        new THREE.Vector3(
          dirX * (baseR + radialOut),
          height * (isInnerShoot ? 1.0 : 0.94),
          dirZ * (baseR + radialOut),
        ),
      ]);

      const stemRadius = isInnerShoot ? 0.0075 : 0.01;
      const stemGeo = new THREE.TubeGeometry(curve, 7, stemRadius, 5, false);
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.castShadow = true;
      foliage.add(stem);
      disposables.push(stemGeo);

      // Terminal leaf oriented outward along stem tip
      const tipMat = isInnerShoot ? leafMats[3] : leafMats[i % 3];
      const tip = curve.getPoint(1);
      const ls =
        spec.leafScale * (isInnerShoot ? 0.78 : 0.78 + 0.34 * ((i * 7) % 5) * 0.25);
      const leaf = new THREE.Mesh(isInnerShoot ? youngLeafGeo : matureLeafGeo, tipMat);
      leaf.position.copy(tip);
      leaf.scale.setScalar(ls);
      leaf.rotation.order = 'YXZ';
      leaf.rotation.y = Math.atan2(dirX, dirZ);
      const baseRotX = isInnerShoot ? 0.42 : 0.64 + tierRatio * 0.42;
      const baseRotZ = ((i % 3) - 1) * 0.16;
      leaf.rotation.x = baseRotX;
      leaf.rotation.z = baseRotZ;
      leaf.castShadow = true;
      leaf.receiveShadow = true;
      foliage.add(leaf);
      plantLeafList.push({
        mesh: leaf,
        baseRotX,
        baseRotZ,
        phase: i * 0.85 + pIdx * 1.4,
      });

      // Secondary mid-stem leaf on alternating main stems for lush layered canopy
      if (!isInnerShoot && i % 2 === 0) {
        const midPt = curve.getPoint(0.58);
        const sideSign = i % 4 === 0 ? 1 : -1;
        const sideAngle = goldenAngle + sideSign * 0.85;
        const midLeaf = new THREE.Mesh(youngLeafGeo, leafMats[(i + 1) % 3]);
        midLeaf.position.copy(midPt);
        midLeaf.scale.setScalar(spec.leafScale * 0.76);
        midLeaf.rotation.order = 'YXZ';
        midLeaf.rotation.y = Math.atan2(Math.cos(sideAngle), Math.sin(sideAngle));
        const midRotX = 0.78 + tierRatio * 0.24;
        const midRotZ = sideSign * 0.22;
        midLeaf.rotation.x = midRotX;
        midLeaf.rotation.z = midRotZ;
        midLeaf.castShadow = true;
        midLeaf.receiveShadow = true;
        foliage.add(midLeaf);
        plantLeafList.push({
          mesh: midLeaf,
          baseRotX: midRotX,
          baseRotZ: midRotZ,
          phase: i * 1.15 + 0.5,
        });
      }
    }

    const hitGeo = new THREE.CylinderGeometry(
      spec.spread * 1.25,
      spec.potTopR * 1.35,
      spec.stemHeight * 1.35,
      10,
    );
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.y = spec.potH + spec.stemHeight * 0.55;
    hitMesh.userData.plantIndex = pIdx;
    plantRoot.add(hitMesh);
    hitTargets.push(hitMesh);
    disposables.push(hitGeo);

    plantRoot.add(foliage);
    foliageGroups.push(foliage);
    leafNodes.push(plantLeafList);
    group.add(plantRoot);
  });

  return {
    group,
    foliageGroups,
    hitTargets,
    triggerBreeze: (plantIndex: number, strength = 1.0) => {
      if (plantIndex < 0 || plantIndex >= breezeEnergy.length) return;
      breezeEnergy[plantIndex] = Math.min(
        1.0,
        Math.max(breezeEnergy[plantIndex], strength),
      );
    },
    update: (time: number, dt: number, reducedMotion: boolean) => {
      for (let i = 0; i < foliageGroups.length; i++) {
        const foliage = foliageGroups[i];
        const leaves = leafNodes[i];
        if (reducedMotion) {
          breezeEnergy[i] = 0;
          foliage.rotation.set(0, 0, 0);
          for (const lf of leaves) {
            lf.mesh.rotation.x = lf.baseRotX;
            lf.mesh.rotation.z = lf.baseRotZ;
          }
          continue;
        }

        breezeEnergy[i] = Math.max(0, breezeEnergy[i] * Math.exp(-dt * 1.45));
        const e = breezeEnergy[i];
        if (e < 0.002) {
          breezeEnergy[i] = 0;
          foliage.rotation.set(0, 0, 0);
          for (const lf of leaves) {
            lf.mesh.rotation.x = lf.baseRotX;
            lf.mesh.rotation.z = lf.baseRotZ;
          }
          continue;
        }

        const phase = i * 2.1;
        foliage.rotation.z =
          (Math.sin(time * 2.6 + phase) * 0.032 +
            Math.sin(time * 4.1 + phase * 1.4) * 0.012) *
          e;
        foliage.rotation.x =
          (Math.cos(time * 2.1 + phase * 1.2) * 0.022 +
            Math.sin(time * 3.5 + phase) * 0.008) *
          e;

        for (const lf of leaves) {
          lf.mesh.rotation.x = lf.baseRotX + Math.sin(time * 4.4 + lf.phase) * 0.055 * e;
          lf.mesh.rotation.z =
            lf.baseRotZ + Math.cos(time * 3.8 + lf.phase * 1.3) * 0.048 * e;
        }
      }
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
