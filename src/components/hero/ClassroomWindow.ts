/**
 * ClassroomWindow (Phase 2 — Premium Architectural Window)
 *
 * Realistic multi-layered 3D classroom window built into the leftWall opening
 * centered at [-7.0, 1.95, -4.05] (opening 1.80m × 2.35m):
 *   - Recessed wall reveal jambs + warm daylight exterior backdrop
 *   - Beveled outer architectural frame (ExtrudeGeometry) + corner joints
 *   - Inner structural sash frame with 2x3 divided-light mullions (6 glass panels)
 *   - Architectural window sill with restrained orange bevel accent
 */
import * as THREE from 'three';
import { CLASSROOM_LAYOUT } from './classroomLayout';

export interface ClassroomWindowHandle {
  group: THREE.Group;
  update: (time: number, reducedMotion: boolean) => void;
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

function createDaylightBackdropTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 640;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Natural daytime sky gradient (richer upper sky -> soft warm horizon)
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#9EC9EC');
    grad.addColorStop(0.45, '#C9E3F7');
    grad.addColorStop(0.78, '#EAF4FC');
    grad.addColorStop(1, '#FFF1DF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft warm sun glow in upper-left sky
    const sunGrad = ctx.createRadialGradient(
      w * 0.28,
      h * 0.24,
      14,
      w * 0.28,
      h * 0.24,
      250,
    );
    sunGrad.addColorStop(0, 'rgba(255, 250, 236, 0.92)');
    sunGrad.addColorStop(0.45, 'rgba(255, 246, 224, 0.42)');
    sunGrad.addColorStop(1, 'rgba(255, 246, 224, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, w, h);

    // Soft distant cloud wisps for natural exterior depth
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(w * 0.62, h * 0.36, 130, 28, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.35, h * 0.56, 110, 22, 0.04, 0, Math.PI * 2);
    ctx.fill();

    // Soft out-of-focus distant foliage & layered green trees at bottom of window
    const horizonGrad = ctx.createLinearGradient(0, h * 0.72, 0, h);
    horizonGrad.addColorStop(0, 'rgba(176, 208, 174, 0)');
    horizonGrad.addColorStop(0.45, 'rgba(134, 176, 128, 0.42)');
    horizonGrad.addColorStop(1, 'rgba(92, 138, 90, 0.72)');
    ctx.fillStyle = horizonGrad;
    ctx.fillRect(0, h * 0.72, w, h * 0.28);

    // Layered sunlit tree canopies for natural outdoor depth
    const canopies: Array<[number, number, number, string]> = [
      [w * 0.14, h * 0.84, 72, 'rgba(84, 132, 76, 0.78)'],
      [w * 0.34, h * 0.8, 88, 'rgba(102, 152, 90, 0.82)'],
      [w * 0.58, h * 0.85, 76, 'rgba(78, 124, 72, 0.76)'],
      [w * 0.82, h * 0.79, 92, 'rgba(96, 146, 84, 0.84)'],
      [w * 0.24, h * 0.88, 64, 'rgba(122, 172, 102, 0.74)'],
      [w * 0.7, h * 0.89, 68, 'rgba(116, 166, 98, 0.72)'],
    ];
    for (const [cx, cy, cr, color] of canopies) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createClassroomWindow(
  enableDaylight = true,
  highDetail = true,
): ClassroomWindowHandle {
  const group = new THREE.Group();
  // Mounted in leftWall (x = -7.0) facing +X into the classroom
  group.position.set(
    CLASSROOM_LAYOUT.window.x,
    CLASSROOM_LAYOUT.window.y,
    CLASSROOM_LAYOUT.window.z,
  );
  group.rotation.y = Math.PI / 2;

  const disposables: Array<{ dispose: () => void }> = [];

  const oakCanvas = document.createElement('canvas');
  oakCanvas.width = 256;
  oakCanvas.height = 128;
  const oCtx = oakCanvas.getContext('2d');
  if (oCtx) {
    oCtx.fillStyle = '#C99866';
    oCtx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 3) {
      const w = Math.sin(y * 0.22) * 0.5 + 0.5;
      oCtx.fillStyle = `rgba(110, 68, 30, ${0.06 + w * 0.08})`;
      oCtx.fillRect(0, y, 256, 2);
    }
  }
  const oakTex = new THREE.CanvasTexture(oakCanvas);
  oakTex.colorSpace = THREE.SRGBColorSpace;
  const oakFrameMat = new THREE.MeshStandardMaterial({
    map: oakTex,
    roughness: 0.66,
    metalness: 0.04,
  });
  disposables.push(oakTex, oakFrameMat);

  const warmWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.46,
    metalness: 0.04,
  });
  const revealMat = new THREE.MeshStandardMaterial({
    color: 0xebe0d2,
    roughness: 0.84,
    metalness: 0.02,
  });
  const sashMat = new THREE.MeshStandardMaterial({
    color: 0x3d2e22,
    roughness: 0.42,
    metalness: 0.22,
  });
  const orangeAccentMat = new THREE.MeshStandardMaterial({
    color: 0xff7a00,
    roughness: 0.34,
    metalness: 0.38,
  });
  const deepOrangeMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.32,
    metalness: 0.46,
  });
  const satinMetalMat = new THREE.MeshStandardMaterial({
    color: 0xbcb5ad,
    roughness: 0.34,
    metalness: 0.65,
  });
  const glassMat = highDetail
    ? new THREE.MeshPhysicalMaterial({
        color: 0xe3f1ff,
        transparent: true,
        opacity: 0.22,
        roughness: 0.05,
        metalness: 0.06,
        ior: 1.5,
        reflectivity: 0.68,
        clearcoat: 0.78,
        clearcoatRoughness: 0.05,
        envMapIntensity: 0.85,
        depthWrite: false,
      })
    : new THREE.MeshStandardMaterial({
        color: 0xdbeeff,
        transparent: true,
        opacity: 0.28,
        roughness: 0.12,
        metalness: 0.12,
        depthWrite: false,
      });
  disposables.push(
    warmWhiteMat,
    revealMat,
    sashMat,
    orangeAccentMat,
    deepOrangeMat,
    satinMetalMat,
    glassMat,
  );

  const openW = 1.8;
  const openH = 2.35;

  // 1. Exterior daylight sky plane recessed behind the wall opening
  const skyTex = createDaylightBackdropTexture();
  const skyMat = new THREE.MeshBasicMaterial({ map: skyTex });
  const skyGeo = new THREE.PlaneGeometry(openW + 0.16, openH + 0.16);
  const skyMesh = new THREE.Mesh(skyGeo, skyMat);
  skyMesh.position.z = -0.3;
  group.add(skyMesh);
  disposables.push(skyTex, skyMat, skyGeo);

  // 2. Deep recessed wall jambs / reveal casing (4 sides, depth 0.32m)
  const jambDepth = 0.32;
  const jambThick = 0.05;
  const topBottomJambGeo = new THREE.BoxGeometry(openW + 0.04, jambThick, jambDepth);
  const sideJambGeo = new THREE.BoxGeometry(jambThick, openH, jambDepth);

  const topJamb = new THREE.Mesh(topBottomJambGeo, revealMat);
  topJamb.position.set(0, openH * 0.5 - jambThick * 0.5, -jambDepth * 0.5 + 0.02);
  const botJamb = new THREE.Mesh(topBottomJambGeo, revealMat);
  botJamb.position.set(0, -openH * 0.5 + jambThick * 0.5, -jambDepth * 0.5 + 0.02);
  const leftJamb = new THREE.Mesh(sideJambGeo, revealMat);
  leftJamb.position.set(-openW * 0.5 + jambThick * 0.5, 0, -jambDepth * 0.5 + 0.02);
  const rightJamb = new THREE.Mesh(sideJambGeo, revealMat);
  rightJamb.position.set(openW * 0.5 - jambThick * 0.5, 0, -jambDepth * 0.5 + 0.02);
  group.add(topJamb, botJamb, leftJamb, rightJamb);
  disposables.push(topBottomJambGeo, sideJambGeo);

  // 3. Outer beveled architectural casing (ExtrudeGeometry) flush with wall
  const outerW = 1.94;
  const outerH = 2.48;
  const innerW = 1.68;
  const innerH = 2.2;
  const outerFrameGeo = new THREE.ExtrudeGeometry(
    makeFrameShape(outerW, outerH, innerW, innerH),
    {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.016,
      bevelSegments: 2,
    },
  );
  const outerFrame = new THREE.Mesh(outerFrameGeo, oakFrameMat);
  outerFrame.position.z = -0.01;
  outerFrame.castShadow = highDetail;
  outerFrame.receiveShadow = true;
  group.add(outerFrame);
  disposables.push(outerFrameGeo);

  // Hollow shadow-gap trim around outer perimeter (never occludes window opening)
  const shadowGapGeo = new THREE.ExtrudeGeometry(
    makeFrameShape(outerW + 0.04, outerH + 0.04, outerW - 0.02, outerH - 0.02),
    { depth: 0.012, bevelEnabled: false },
  );
  const shadowGap = new THREE.Mesh(shadowGapGeo, revealMat);
  shadowGap.position.z = -0.012;
  group.add(shadowGap);
  disposables.push(shadowGapGeo);

  // 4. Recessed inner structural sash frame (warm espresso-bronze for clear depth)
  const sashInnerW = 1.54;
  const sashInnerH = 2.06;
  const sashGeo = new THREE.ExtrudeGeometry(
    makeFrameShape(innerW + 0.02, innerH + 0.02, sashInnerW, sashInnerH),
    {
      depth: 0.065,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    },
  );
  const sashFrame = new THREE.Mesh(sashGeo, sashMat);
  sashFrame.position.z = -0.15;
  sashFrame.castShadow = highDetail;
  sashFrame.receiveShadow = true;
  group.add(sashFrame);
  disposables.push(sashGeo);

  // 5. Divided-light mullions (1 vertical center mullion + 2 horizontal transoms = 6 panes)
  const vMullionGeo = new THREE.BoxGeometry(0.044, sashInnerH, 0.05);
  const vMullion = new THREE.Mesh(vMullionGeo, sashMat);
  vMullion.position.set(0, 0, -0.125);
  vMullion.castShadow = highDetail;

  const hTransomGeo = new THREE.BoxGeometry(sashInnerW, 0.04, 0.05);
  const transomY1 = sashInnerH / 6;
  const transomY2 = -sashInnerH / 6;
  const hTransom1 = new THREE.Mesh(hTransomGeo, sashMat);
  hTransom1.position.set(0, transomY1, -0.125);
  hTransom1.castShadow = highDetail;
  const hTransom2 = new THREE.Mesh(hTransomGeo, sashMat);
  hTransom2.position.set(0, transomY2, -0.125);
  hTransom2.castShadow = highDetail;

  // Fine orange architectural inlay strips on the front face of the outer frame
  const hAccentGeo = new THREE.BoxGeometry(innerW + 0.02, 0.018, 0.016);
  const topAccent = new THREE.Mesh(hAccentGeo, orangeAccentMat);
  topAccent.position.set(0, innerH * 0.5 + 0.065, 0.084);
  const botAccent = new THREE.Mesh(hAccentGeo, orangeAccentMat);
  botAccent.position.set(0, -innerH * 0.5 - 0.065, 0.084);
  group.add(vMullion, hTransom1, hTransom2, topAccent, botAccent);
  disposables.push(vMullionGeo, hTransomGeo, hAccentGeo);

  // 6. Six individual recessed glass panes (2 cols x 3 rows) + subtle specular sheen
  const paneW = (sashInnerW - 0.044) * 0.5 - 0.008;
  const paneH = sashInnerH / 3 - 0.032;
  const paneGeo = new THREE.PlaneGeometry(paneW, paneH);
  const colXs = [-(paneW * 0.5 + 0.022), paneW * 0.5 + 0.022];
  const rowYs = [sashInnerH / 3, 0, -sashInnerH / 3];
  for (const px of colXs) {
    for (const py of rowYs) {
      const pane = new THREE.Mesh(paneGeo, glassMat);
      pane.position.set(px, py, -0.13);
      group.add(pane);
    }
  }
  disposables.push(paneGeo);

  // Subtle diagonal glass reflection sheen across the window opening
  const sheenMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.075,
    depthWrite: false,
  });
  const sheenGeo = new THREE.PlaneGeometry(0.18, sashInnerH * 1.15);
  const sheen1 = new THREE.Mesh(sheenGeo, sheenMat);
  sheen1.position.set(-0.22, 0.05, -0.122);
  sheen1.rotation.z = -0.32;
  const sheen2 = new THREE.Mesh(sheenGeo, sheenMat);
  sheen2.position.set(0.12, -0.05, -0.122);
  sheen2.rotation.z = -0.32;
  sheen2.scale.set(0.55, 1, 1);
  group.add(sheen1, sheen2);
  disposables.push(sheenMat, sheenGeo);

  // 7. Detailed corner joints & hex fasteners on outer frame front face
  const cornerGeo = new THREE.BoxGeometry(0.13, 0.13, 0.024);
  const boltGeo = highDetail ? new THREE.CylinderGeometry(0.014, 0.014, 0.018, 6) : null;
  for (const cx of [-outerW * 0.5 + 0.07, outerW * 0.5 - 0.07]) {
    for (const cy of [-outerH * 0.5 + 0.07, outerH * 0.5 - 0.07]) {
      const joint = new THREE.Mesh(cornerGeo, deepOrangeMat);
      joint.position.set(cx, cy, 0.08);
      group.add(joint);
      if (boltGeo) {
        const bolt = new THREE.Mesh(boltGeo, satinMetalMat);
        bolt.rotation.x = Math.PI * 0.5;
        bolt.position.set(cx, cy, 0.095);
        group.add(bolt);
      }
    }
  }
  disposables.push(cornerGeo);
  if (boltGeo) disposables.push(boltGeo);

  // 8. Architectural window sill projecting cleanly into the room
  const sillW = outerW + 0.16;
  const sillGeo = new THREE.BoxGeometry(sillW, 0.075, 0.28);
  const sill = new THREE.Mesh(sillGeo, warmWhiteMat);
  sill.position.set(0, -outerH * 0.5 - 0.02, 0.04);
  sill.castShadow = highDetail;
  sill.receiveShadow = true;

  const sillLipGeo = new THREE.BoxGeometry(sillW + 0.02, 0.026, 0.03);
  const sillLip = new THREE.Mesh(sillLipGeo, orangeAccentMat);
  sillLip.position.set(0, -outerH * 0.5 - 0.015, 0.185);

  // Subtle architectural graduation ticks along the window sill lip (desktop/tablet)
  if (highDetail) {
    const sillTickGeo = new THREE.BoxGeometry(0.014, 0.03, 0.012);
    for (const tx of [-0.68, -0.34, 0, 0.34, 0.68]) {
      const tick = new THREE.Mesh(sillTickGeo, satinMetalMat);
      tick.position.set(tx, -outerH * 0.5 - 0.015, 0.2);
      group.add(tick);
    }
    disposables.push(sillTickGeo);
  }

  group.add(sill, sillLip);
  disposables.push(sillGeo, sillLipGeo);

  // 9. Subtle natural daylight entering through the window onto nearby surfaces
  let windowDaylight: THREE.SpotLight | null = null;
  let sillBounce: THREE.PointLight | null = null;
  const baseDaylightIntensity = 0.85;
  const baseBounceIntensity = 0.28;

  if (enableDaylight) {
    windowDaylight = new THREE.SpotLight(
      0xfff6ea,
      baseDaylightIntensity,
      6.2,
      Math.PI * 0.34,
      0.92,
      1.6,
    );
    windowDaylight.position.set(0, 0.3, 0.45);
    windowDaylight.target.position.set(0, -2.6, 1.9);
    group.add(windowDaylight, windowDaylight.target);

    sillBounce = new THREE.PointLight(0xeef6ff, baseBounceIntensity, 3.2, 1.8);
    sillBounce.position.set(0, -0.3, 0.35);
    group.add(sillBounce);
  }

  return {
    group,
    update: (time: number, reducedMotion: boolean) => {
      if (!windowDaylight || !sillBounce) return;
      if (reducedMotion) {
        windowDaylight.intensity = baseDaylightIntensity;
        sillBounce.intensity = baseBounceIntensity;
        return;
      }
      const wave = Math.sin(time * 0.35) * 0.7 + Math.sin(time * 0.21 + 1.1) * 0.3;
      windowDaylight.intensity = baseDaylightIntensity + wave * 0.055;
      sillBounce.intensity = baseBounceIntensity + wave * 0.022;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
