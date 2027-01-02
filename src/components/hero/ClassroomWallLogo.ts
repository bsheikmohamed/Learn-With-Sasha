/**
 * ClassroomWallLogo — Architectural 3D wall plaque mounted on the front/rear
 * classroom wall immediately to the right of the main EducationalBoard,
 * displaying the official Learn With Sasha logo (/logo.png) and wordmark.
 *
 * Mounted flush against rearWall (z = -5.20) at [5.16, 2.08, -5.18], facing +Z.
 */
import * as THREE from 'three';

export interface ClassroomWallLogoHandle {
  group: THREE.Group;
  dispose: () => void;
}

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

function createWordmarkTexture(): THREE.CanvasTexture {
  const w = 1536;
  const h = 768;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(w / 768, h / 384);
    const lw = 768;
    const lh = 384;
    ctx.fillStyle = '#FFF8F0';
    ctx.fillRect(0, 0, lw, lh);

    // Subtle architectural coordinate border
    ctx.strokeStyle = 'rgba(255, 122, 0, 0.24)';
    ctx.lineWidth = 4;
    ctx.strokeRect(16, 16, lw - 32, lh - 32);

    // Subtle golden-ratio horizontal divider
    ctx.strokeStyle = 'rgba(255, 177, 94, 0.58)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(270, lh * 0.58);
    ctx.lineTo(lw - 48, lh * 0.58);
    ctx.stroke();

    // Right-side wordmark lockup ("Learn With" + "Sasha")
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#2A1F17';
    ctx.font = '700 44px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('Learn With', 270, 152);

    ctx.fillStyle = '#FF7A00';
    ctx.font = '800 72px ui-sans-serif, system-ui, sans-serif';
    ctx.fillText('Sasha', 270, 214);

    // Subtitle
    ctx.fillStyle = '#5C4738';
    ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('PERSONALIZED LEARNING', 270, 266);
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

function createWallShadowTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 12, w * 0.5, h * 0.5, 62);
    grad.addColorStop(0, 'rgba(42, 31, 23, 0.24)');
    grad.addColorStop(0.65, 'rgba(42, 31, 23, 0.08)');
    grad.addColorStop(1, 'rgba(42, 31, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomWallLogo(highDetail = true): ClassroomWallLogoHandle {
  const group = new THREE.Group();
  // Mounted flush on rearWall (z = -5.20) in the upper-middle front-right wall bay
  group.position.set(5.22, 2.9, -5.18);
  group.rotation.y = 0;
  group.scale.setScalar(1.04);

  const disposables: Array<{ dispose: () => void }> = [];

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.56,
    metalness: 0.03,
    envMapIntensity: 0.45,
  });
  const innerRevealMat = new THREE.MeshStandardMaterial({
    color: 0xe6dacb,
    roughness: 0.78,
    metalness: 0.02,
  });
  const orangeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.36,
    metalness: 0.32,
  });
  const deepOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.34,
    metalness: 0.38,
  });
  const satinMetalMat = new THREE.MeshStandardMaterial({
    color: 0xbcb5ad,
    roughness: 0.34,
    metalness: 0.62,
  });
  disposables.push(whiteMat, innerRevealMat, orangeMat, deepOrangeMat, satinMetalMat);

  const outerW = 1.44;
  const outerH = 0.8;
  const innerW = 1.28;
  const innerH = 0.64;

  // 0. Subtle wall contact shadow behind the plaque
  const wallShadowTex = createWallShadowTexture();
  const wallShadowMat = new THREE.MeshBasicMaterial({
    map: wallShadowTex,
    transparent: true,
    depthWrite: false,
  });
  const wallShadowGeo = new THREE.PlaneGeometry(outerW + 0.18, outerH + 0.18);
  const wallShadow = new THREE.Mesh(wallShadowGeo, wallShadowMat);
  wallShadow.position.z = -0.008;
  group.add(wallShadow);
  disposables.push(wallShadowTex, wallShadowMat, wallShadowGeo);

  // 1. Solid rear mounting backplate + beveled architectural frame + inner shadow-reveal trim
  const backplateGeo = new THREE.BoxGeometry(outerW - 0.04, outerH - 0.04, 0.02);
  const backplate = new THREE.Mesh(backplateGeo, innerRevealMat);
  backplate.position.z = -0.006;
  backplate.castShadow = highDetail;
  backplate.receiveShadow = true;

  const frameGeo = new THREE.ExtrudeGeometry(
    makeFrameShape(outerW, outerH, innerW, innerH),
    {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
    },
  );
  const frame = new THREE.Mesh(frameGeo, whiteMat);
  frame.castShadow = highDetail;
  frame.receiveShadow = true;

  const revealGeo = new THREE.ExtrudeGeometry(
    makeFrameShape(innerW + 0.012, innerH + 0.012, innerW - 0.02, innerH - 0.02),
    { depth: 0.016, bevelEnabled: false },
  );
  const revealTrim = new THREE.Mesh(revealGeo, innerRevealMat);
  revealTrim.position.z = 0.006;
  group.add(backplate, frame, revealTrim);
  disposables.push(backplateGeo, frameGeo, revealGeo);

  // 2. Recessed wordmark backing panel
  const wordmarkTex = createWordmarkTexture();
  const wordmarkMat = new THREE.MeshStandardMaterial({
    map: wordmarkTex,
    roughness: 0.78,
    metalness: 0.01,
    envMapIntensity: 0.25,
  });
  const panelGeo = new THREE.PlaneGeometry(innerW + 0.02, innerH + 0.02);
  const panel = new THREE.Mesh(panelGeo, wordmarkMat);
  panel.position.z = 0.012;
  panel.receiveShadow = true;
  group.add(panel);
  disposables.push(wordmarkTex, wordmarkMat, panelGeo);

  // 3. Official Learn With Sasha logo mark (/logo.png) mounted 1:1 on the left side of the plaque
  const loader = new THREE.TextureLoader();
  const logoTex = loader.load('/logo.png');
  logoTex.colorSpace = THREE.SRGBColorSpace;
  logoTex.minFilter = THREE.LinearMipmapLinearFilter;
  logoTex.magFilter = THREE.LinearFilter;
  logoTex.generateMipmaps = true;
  logoTex.anisotropy = highDetail ? 8 : 2;
  const logoMat = new THREE.MeshStandardMaterial({
    map: logoTex,
    transparent: true,
    roughness: 0.72,
    metalness: 0.01,
    envMapIntensity: 0.25,
  });
  const logoSize = 0.42;
  const logoGeo = new THREE.PlaneGeometry(logoSize, logoSize);
  const logoMesh = new THREE.Mesh(logoGeo, logoMat);
  logoMesh.position.set(-0.38, 0.0, 0.016);
  group.add(logoMesh);
  disposables.push(logoTex, logoMat, logoGeo);

  // 4. Orange architectural corner brackets & satin-metal pins
  const cornerGeo = new THREE.BoxGeometry(0.09, 0.09, 0.016);
  const pinGeo = highDetail ? new THREE.CylinderGeometry(0.009, 0.009, 0.014, 6) : null;
  for (const cx of [-outerW * 0.5 + 0.045, outerW * 0.5 - 0.045]) {
    for (const cy of [-outerH * 0.5 + 0.045, outerH * 0.5 - 0.045]) {
      const bracket = new THREE.Mesh(cornerGeo, deepOrangeMat);
      bracket.position.set(cx, cy, 0.042);
      group.add(bracket);
      if (pinGeo) {
        const pin = new THREE.Mesh(pinGeo, satinMetalMat);
        pin.rotation.x = Math.PI * 0.5;
        pin.position.set(cx, cy, 0.052);
        group.add(pin);
      }
    }
  }
  disposables.push(cornerGeo);
  if (pinGeo) disposables.push(pinGeo);

  // 5. Subtle orange bottom accent rail
  const railGeo = new THREE.BoxGeometry(outerW + 0.04, 0.02, 0.046);
  const rail = new THREE.Mesh(railGeo, orangeMat);
  rail.position.set(0, -outerH * 0.5 - 0.01, 0.02);
  group.add(rail);
  disposables.push(railGeo);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
