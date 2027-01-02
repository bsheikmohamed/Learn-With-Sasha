/**
 * CameraController (Level 12 — Cinematic Classroom Camera)
 *
 * Professionally composed perspective prioritizing:
 *   1. Main Educational Board (clearly readable, uncropped)
 *   2. Original Sasha 3D model (center, unobstructed)
 *   3. Left-side Notice Board + Right-side Wall Logo framing on desktop/laptop/tablet
 *   4. Desk & Bench (right-foreground depth without obscuring Sasha)
 *   5. Mathematical walls, floor geometry, and coffered ceiling
 *
 * Adapts smoothly across desktop, laptop, tablet, and mobile viewports
 * (including narrow portrait aspect ratios) with restrained, damped parallax.
 */
import * as THREE from 'three';
import type { ViewportTier } from './PixelDustSystem';

export interface CameraConfig {
  fov: number;
  basePos: THREE.Vector3;
  lookAt: THREE.Vector3;
  parallaxX: number;
  parallaxY: number;
}

export function getCameraConfig(tier: ViewportTier, aspect = 16 / 9): CameraConfig {
  if (tier === 'desktop') {
    const isLaptop = aspect < 1.65;
    return {
      fov: isLaptop ? 50 : 48,
      basePos: new THREE.Vector3(0, 1.48, isLaptop ? 8.65 : 8.35),
      lookAt: new THREE.Vector3(0, 0.88, -2.0),
      parallaxX: 0.26,
      parallaxY: 0.15,
    };
  }

  if (tier === 'tablet') {
    const portraitBoost = aspect < 1.15 ? Math.min(10, (1.15 - aspect) * 24) : 0;
    return {
      fov: 50 + portraitBoost,
      basePos: new THREE.Vector3(0, 1.42, aspect < 1.0 ? 10.2 : 9.2),
      lookAt: new THREE.Vector3(0, 0.86, -2.0),
      parallaxX: 0.16,
      parallaxY: 0.1,
    };
  }

  // Mobile: ensure the Main Board (±3.64) + framing oak beams stay uncropped on narrow screens
  const narrowBoost = aspect < 0.65 ? Math.min(12, (0.65 - aspect) * 32) : 0;
  return {
    fov: 54 + narrowBoost,
    basePos: new THREE.Vector3(0, 1.34, 10.4),
    lookAt: new THREE.Vector3(0, 0.84, -2.0),
    parallaxX: 0.1,
    parallaxY: 0.07,
  };
}

export class CameraController {
  private camera: THREE.PerspectiveCamera;
  private basePos: THREE.Vector3;
  private baseLookAt: THREE.Vector3;
  private parallaxX: number;
  private parallaxY: number;
  private currentX = 0;
  private currentY = 0;

  constructor(aspect: number, tier: ViewportTier) {
    const cfg = getCameraConfig(tier, aspect);
    this.basePos = cfg.basePos;
    this.baseLookAt = cfg.lookAt;
    this.parallaxX = cfg.parallaxX;
    this.parallaxY = cfg.parallaxY;
    this.camera = new THREE.PerspectiveCamera(cfg.fov, aspect, 0.1, 60);
    this.camera.position.copy(this.basePos);
    this.camera.lookAt(this.baseLookAt);
  }

  get instance(): THREE.PerspectiveCamera {
    return this.camera;
  }

  resize(aspect: number, tier: ViewportTier) {
    const cfg = getCameraConfig(tier, aspect);
    this.basePos.copy(cfg.basePos);
    this.baseLookAt.copy(cfg.lookAt);
    this.parallaxX = cfg.parallaxX;
    this.parallaxY = cfg.parallaxY;
    this.camera.fov = cfg.fov;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  update(
    pointerX: number,
    pointerY: number,
    scrollProgress: number,
    reducedMotion: boolean,
    dt = 1 / 60,
  ) {
    if (reducedMotion) {
      this.camera.position.copy(this.basePos);
      this.camera.lookAt(this.baseLookAt);
      return;
    }

    // Frame-rate-independent exponential damping
    const damp = 1 - Math.exp(-3.8 * dt);
    this.currentX += (pointerX - this.currentX) * damp;
    this.currentY += (pointerY - this.currentY) * damp;

    // Restrained scroll-driven camera path supporting Hero -> lower section transition
    const s = Math.min(1, Math.max(0, scrollProgress));
    const smoothS = s * s * (3 - 2 * s);
    const forwardZ = this.basePos.z > 8.5 ? 0.85 : 1.15;

    this.camera.position.x = this.basePos.x + this.currentX * this.parallaxX;
    this.camera.position.y =
      this.basePos.y - this.currentY * this.parallaxY + smoothS * 0.18;
    this.camera.position.z = this.basePos.z - smoothS * forwardZ;
    this.camera.lookAt(
      this.baseLookAt.x,
      this.baseLookAt.y + smoothS * 0.28,
      this.baseLookAt.z - smoothS * 0.45,
    );
  }
}
