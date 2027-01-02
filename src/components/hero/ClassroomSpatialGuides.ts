/**
 * ClassroomSpatialGuides (Phase 1 — Temporary Validation Bounding Volumes)
 *
 * Non-interactive wireframe + translucent volume guides used strictly during
 * Phase 1 to validate wall alignment, floor contact, camera visibility, and
 * UI/object clearances before creating detailed 3D assets.
 */
import * as THREE from 'three';

export interface SpatialGuideSpec {
  window: { pos: [number, number, number]; size: [number, number, number] };
  plants: Array<{ pos: [number, number, number]; radius: number; height: number }>;
  bookshelf: { pos: [number, number, number]; size: [number, number, number] };
}

export const SPATIAL_SPECS: SpatialGuideSpec = {
  // Left wall (x = -7), fully visible inside rear-left bay z ∈ [-4.95, -3.15]
  window: {
    pos: [-6.9, 1.95, -4.05],
    size: [0.18, 2.35, 1.8],
  },
  // Grounded on floorY = -1.6 in rear corners near window & bookshelf
  plants: [
    { pos: [-6.25, -1.6, -4.55], radius: 0.34, height: 1.65 },
    { pos: [5.65, -1.6, -4.55], radius: 0.32, height: 1.22 },
  ],
  // Right wall (x = +7), grounded on floorY = -1.6, framed inside desktop/laptop view
  bookshelf: {
    pos: [6.62, -1.6, -3.85],
    size: [0.54, 2.25, 1.75],
  },
};

export interface SpatialGuidesHandle {
  group: THREE.Group;
  dispose: () => void;
}

function makeGuideBox(
  size: [number, number, number],
  color: number,
): {
  mesh: THREE.Mesh;
  wire: THREE.LineSegments;
  disposables: Array<{ dispose: () => void }>;
} {
  const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  const edges = new THREE.EdgesGeometry(geo);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const lineMat = new THREE.LineBasicMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  const wire = new THREE.LineSegments(edges, lineMat);
  return { mesh, wire, disposables: [geo, edges, mat, lineMat] };
}

export function createSpatialGuides(): SpatialGuidesHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];

  // 1. Left Window Volume removed in Phase 2 (replaced by ClassroomWindow)

  // 2. Plant Volumes removed in Phase 4 (replaced by ClassroomPlants)

  // 3. Right Bookshelf Volume (grounded at y = floorY = -1.6)
  const shelfBox = makeGuideBox(SPATIAL_SPECS.bookshelf.size, 0xe86500);
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(
    SPATIAL_SPECS.bookshelf.pos[0],
    SPATIAL_SPECS.bookshelf.pos[1] + SPATIAL_SPECS.bookshelf.size[1] * 0.5,
    SPATIAL_SPECS.bookshelf.pos[2],
  );
  shelfGroup.add(shelfBox.mesh, shelfBox.wire);
  group.add(shelfGroup);
  disposables.push(...shelfBox.disposables);

  return {
    group,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
