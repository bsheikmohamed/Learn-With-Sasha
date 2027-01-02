/**
 * classroomLayout — Single source of truth for 3D classroom coordinate system,
 * room bounds, wall mounting planes, and grounded furniture anchors.
 *
 * World Coordinate Convention:
 *   X: horizontal classroom width  [-7.0 (left wall) .. +7.0 (right wall)]
 *   Y: vertical height             [-1.6 (floor)     .. +5.2 (ceiling)]
 *   Z: classroom depth             [-5.2 (front/rear teaching wall) .. +6.8 (camera side)]
 */
export const CLASSROOM_LAYOUT = {
  room: {
    width: 14,
    height: 6.8,
    depth: 12,
    floorY: -1.6,
    ceilingY: 5.2,
    midY: 1.8,
    rearZ: -5.2,
    leftX: -7.0,
    rightX: 7.0,
    centerZ: 0.8,
  },
  rearWallBays: {
    leftX: -5.22,
    rightX: 5.22,
    bottomY: 0.65,
    topY: 4.15,
  },
  boards: {
    main: { x: 0, y: 1.72, z: -5.0 },
    notice: { x: -5.2, y: 1.62, z: -5.0 },
    wallLogo: { x: 5.22, y: 2.9, z: -5.18, scale: 1.04 },
    // Right side wall (x = +7), above the bookshelf, between the rear corner and the z=-2.4 pilaster.
    // Rotated -90deg about Y in ClassroomSideBoards so the face looks into the room (-X).
    calendar: { x: 6.975, y: 2.55, z: -3.75, width: 2.4, height: 1.69, depth: 0.045 },
  },
  window: {
    x: -7.0,
    y: 1.95,
    z: -4.05,
  },
  bookshelf: {
    x: 6.71,
    y: -1.6,
    z: -3.35,
    width: 2.65,
    height: 2.52,
    depth: 0.56,
    topY: -1.6 + 2.52, // +0.92
  },
  furniture: {
    rightDesktop: { x: 2.35, y: -1.6, z: 0.45 },
    rightOuterRow1: { x: 4.15, y: -1.6, z: 0.45 },
    rightRow2Inner: { x: 2.35, y: -1.6, z: 2.25 },
    rightRow2Outer: { x: 4.15, y: -1.6, z: 2.25 },
    rightMobile: { x: 1.9, y: -1.6, z: 1.55 },
    leftDesktop: { x: -2.45, y: -1.6, z: -0.15 },
    leftOuterRow1: { x: -4.25, y: -1.6, z: -0.15 },
  },
} as const;
