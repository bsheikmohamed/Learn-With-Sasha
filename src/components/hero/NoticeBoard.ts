/**
 * NoticeBoard — Enlarged Static Classroom Noticeboard
 *
 * Mounted on the left side of the front/rear classroom wall at [-5.20, 1.62, -5.00]
 * (3.12m x 2.40m outer architectural frame, 2.64m x 1.88m satin-matte white display).
 *
 * Presents clean, organised, static Learn With Sasha classroom notices using
 * #FFFFFF / #FFF8F0 surfaces, #202020 typography, #FF7A00 accents, and #D9D9D9
 * dividers — with zero animation overhead after migrating math animations to
 * the Main Mathematics Board (EducationalBoard.ts).
 */
import * as THREE from 'three';
import { drawRoundedRect } from './mathConcepts';

export interface NoticeBoardHandle {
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

function createStaticNoticeTexture(): THREE.CanvasTexture {
  // 1680x1200 matches 2.64m x 1.88m (1.404:1) display plane cleanly
  const texW = 1680;
  const texH = 1200;
  const w = 1260;
  const h = 900;
  const canvas = document.createElement('canvas');
  canvas.width = texW;
  canvas.height = texH;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.scale(texW / w, texH / h);

    // Warm-white architectural noticeboard surface
    ctx.fillStyle = '#FFF8F0';
    ctx.fillRect(0, 0, w, h);

    const paperGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.45,
      80,
      w * 0.5,
      h * 0.5,
      w * 0.6,
    );
    paperGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
    paperGrad.addColorStop(1, 'rgba(247, 239, 228, 0.35)');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle registration border
    ctx.strokeStyle = '#D9D9D9';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Header banner
    ctx.fillStyle = '#FF7A00';
    drawRoundedRect(ctx, 44, 42, w - 88, 76, 12);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 32px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('CLASSROOM NOTICEBOARD', 74, 80);

    ctx.textAlign = 'right';
    ctx.font = '700 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('LEARN WITH SASHA', w - 74, 80);

    // Notice Card 1: Learning Platform
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#D9D9D9';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 44, 144, w - 88, 206, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(44, 168, 8, 158);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FF7A00';
    ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('01 · LEARNING PLATFORM', 78, 184);

    ctx.fillStyle = '#202020';
    ctx.font = '700 28px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillText('Personalized Math Tutoring with Sasha', 78, 232);

    ctx.font = '500 22px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillText(
      'Step-by-step derivations, interactive visual explanations, and',
      78,
      278,
    );
    ctx.fillText('concept-checked quizzes tailored to your pace and level.', 78, 312);

    // Notice Card 2: Available Courses
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#D9D9D9';
    drawRoundedRect(ctx, 44, 376, w - 88, 268, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(44, 400, 8, 220);

    ctx.fillStyle = '#FF7A00';
    ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('02 · AVAILABLE COURSES', 78, 416);

    const courses = [
      '• Full Stack Development',
      '• React JS Mastery',
      '• Data Analytics',
      '• AI-Powered Learning',
      '• Interactive 3D / AR Learning',
    ];
    ctx.fillStyle = '#202020';
    ctx.font = '600 24px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    courses.forEach((course, idx) => {
      const col = idx < 3 ? 0 : 1;
      const row = idx < 3 ? idx : idx - 3;
      const cx = col === 0 ? 78 : 650;
      const cy = 472 + row * 54;
      ctx.fillText(course, cx, cy);
    });

    // Notice Card 3: Classroom Guide
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#D9D9D9';
    drawRoundedRect(ctx, 44, 670, w - 88, 186, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(44, 694, 8, 138);

    ctx.fillStyle = '#FF7A00';
    ctx.font = '800 20px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText('03 · CLASSROOM GUIDE', 78, 710);

    ctx.fillStyle = '#202020';
    ctx.font = '600 23px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillText(
      '• Use the right-wall bookshelf to preview and open course pages.',
      78,
      762,
    );
    ctx.fillText(
      '• Select any math concept on the central board or click Get Started.',
      78,
      808,
    );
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

export function createNoticeBoard(): NoticeBoardHandle {
  const group = new THREE.Group();
  // Enlarged 3.12m x 2.40m noticeboard filling the left rear bay [-6.76 .. -3.64]
  // with flush rear wall mount at z = -5.20
  group.position.set(-5.2, 1.62, -5.0);

  const disposables: Array<{ dispose: () => void }> = [];

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.52,
    metalness: 0.04,
    envMapIntensity: 0.5,
  });
  const deepOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.34,
    metalness: 0.42,
  });
  const primaryOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.36,
    metalness: 0.32,
  });
  const neutralBorderMat = new THREE.MeshStandardMaterial({
    color: 0xd9d9d9,
    roughness: 0.65,
    metalness: 0.06,
  });
  disposables.push(whiteMat, deepOrangeMat, primaryOrangeMat, neutralBorderMat);

  // Layer 1: Beveled outer architectural frame (3.12m x 2.40m)
  const l1W = 3.12;
  const l1H = 2.4;
  const l1Geo = new THREE.ExtrudeGeometry(makeFrameShape(l1W, l1H, 2.84, 2.12), {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.024,
    bevelSegments: 2,
  });
  const layer1 = new THREE.Mesh(l1Geo, whiteMat);
  layer1.position.z = -0.02;
  layer1.castShadow = true;
  layer1.receiveShadow = true;
  group.add(layer1);
  disposables.push(l1Geo);

  // Layer 2: Secondary orange architectural trim frame
  const l2Geo = new THREE.ExtrudeGeometry(makeFrameShape(2.88, 2.16, 2.66, 1.9), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  const layer2 = new THREE.Mesh(l2Geo, deepOrangeMat);
  layer2.position.z = -0.036;
  layer2.castShadow = true;
  layer2.receiveShadow = true;
  group.add(layer2);
  disposables.push(l2Geo);

  // Layer 3: Subtle neutral inner reveal border
  const l3Geo = new THREE.ExtrudeGeometry(makeFrameShape(2.68, 1.92, 2.62, 1.86), {
    depth: 0.02,
    bevelEnabled: false,
  });
  const layer3 = new THREE.Mesh(l3Geo, neutralBorderMat);
  layer3.position.z = -0.056;
  layer3.receiveShadow = true;
  group.add(layer3);
  disposables.push(l3Geo);

  // Layer 4: Static satin-matte white noticeboard display (2.64m x 1.88m)
  const displayTex = createStaticNoticeTexture();
  const displayGeo = new THREE.PlaneGeometry(2.64, 1.88);
  const displayMat = new THREE.MeshStandardMaterial({
    map: displayTex,
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.14,
  });
  const displayMesh = new THREE.Mesh(displayGeo, displayMat);
  displayMesh.position.z = -0.058;
  displayMesh.receiveShadow = true;

  // Rear wall-mount chassis connecting board flush to rear wall (z = -5.20)
  const mountGeo = new THREE.BoxGeometry(3.08, 2.36, 0.14);
  const mountMesh = new THREE.Mesh(mountGeo, whiteMat);
  mountMesh.position.z = -0.15;
  mountMesh.castShadow = true;
  mountMesh.receiveShadow = true;

  group.add(displayMesh, mountMesh);
  disposables.push(displayTex, displayGeo, displayMat, mountGeo);

  // Corner joints & hex-bolt hardware
  const bracketGeo = new THREE.BoxGeometry(0.22, 0.22, 0.13);
  const capGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
  const boltGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.03, 6);
  for (const cx of [-l1W * 0.5 + 0.09, l1W * 0.5 - 0.09]) {
    for (const cy of [-l1H * 0.5 + 0.09, l1H * 0.5 - 0.09]) {
      const bracket = new THREE.Mesh(bracketGeo, primaryOrangeMat);
      bracket.position.set(cx, cy, 0.025);
      const cap = new THREE.Mesh(capGeo, deepOrangeMat);
      cap.position.set(cx, cy, 0.028);
      const bolt = new THREE.Mesh(boltGeo, whiteMat);
      bolt.rotation.x = Math.PI * 0.5;
      bolt.position.set(cx, cy, 0.105);
      group.add(bracket, cap, bolt);
    }
  }

  // Lower architectural pin/marker ledge
  const ledgeGeo = new THREE.BoxGeometry(2.4, 0.04, 0.13);
  const ledge = new THREE.Mesh(ledgeGeo, whiteMat);
  ledge.position.set(0, -l1H * 0.5 - 0.02, 0.06);
  ledge.castShadow = true;
  ledge.receiveShadow = true;
  group.add(ledge);

  disposables.push(bracketGeo, capGeo, boltGeo, ledgeGeo);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
