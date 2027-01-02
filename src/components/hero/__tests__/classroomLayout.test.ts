import { beforeAll, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { CLASSROOM_LAYOUT } from '../classroomLayout';
import { createClassroomBookshelf } from '../ClassroomBookshelf';
import { getCameraConfig } from '../CameraController';
import { createClassroomEnvironment } from '../ClassroomEnvironment';
import { createEducationalBoard } from '../EducationalBoard';
import { createClassroomFurniture, FURNITURE_DIMENSIONS } from '../ClassroomFurniture';
import { createClassroomPlants } from '../ClassroomPlants';
import { createClassroomSideBoards } from '../ClassroomSideBoards';

beforeAll(() => {
  const noop = () => undefined;
  const mockCtx = new Proxy(
    {
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      measureText: () => ({ width: 40 }),
    },
    {
      get(target, prop) {
        if (prop in target) return target[prop as keyof typeof target];
        return noop;
      },
      set() {
        return true;
      },
    },
  );
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    mockCtx as unknown as RenderingContext,
  );
});

describe('Phase 1: 3D Classroom Structural Alignment', () => {
  it('grounds bookshelf and rests shelf accessories flush on topY (+0.92)', () => {
    const bookshelf = createClassroomBookshelf(false);
    const sideBoards = createClassroomSideBoards();
    bookshelf.group.updateMatrixWorld(true);
    sideBoards.group.updateMatrixWorld(true);

    const shelfBox = new THREE.Box3().setFromObject(bookshelf.group);
    expect(shelfBox.min.y).toBeCloseTo(CLASSROOM_LAYOUT.room.floorY, 2);
    expect(shelfBox.max.y).toBeCloseTo(CLASSROOM_LAYOUT.bookshelf.topY, 2);
    // Bookshelf and its floor shadow stay strictly inside rightX <= 7.0
    expect(shelfBox.max.x).toBeLessThanOrEqual(CLASSROOM_LAYOUT.room.rightX + 0.01);

    // Side-wall concept boards are removed to keep left and right walls uncluttered
    expect('leftMathTrig' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('leftMathCoord' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('rightPhysicsMech' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('rightPhysicsWaves' in CLASSROOM_LAYOUT.boards).toBe(false);

    bookshelf.dispose();
    sideBoards.dispose();
  });

  it('removes upper Chemistry board, mounts the Calendar on the right wall, and supports Calendar/Timetable views', () => {
    const { calendar } = CLASSROOM_LAYOUT.boards;

    expect('chemistry' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('rightTransomY' in CLASSROOM_LAYOUT.rearWallBays).toBe(false);

    // Calendar hangs on the right side wall, facing into the room
    const { rightX, rearZ, floorY } = CLASSROOM_LAYOUT.room;
    expect(calendar.x + calendar.depth * 0.5).toBeCloseTo(rightX, 2);
    expect(calendar.x).toBeLessThan(rightX);

    // Within the free wall run: clear of the rear corner and the z = -2.4 pilaster
    expect(calendar.z - calendar.width * 0.5).toBeGreaterThan(rearZ + 0.1);
    expect(calendar.z + calendar.width * 0.5).toBeLessThan(-2.4 - 0.1);

    // Above the bookshelf and below the crown/header beam
    expect(calendar.y - calendar.height * 0.5).toBeGreaterThan(
      CLASSROOM_LAYOUT.bookshelf.topY + 0.5,
    );
    expect(calendar.y + calendar.height * 0.5).toBeLessThan(
      CLASSROOM_LAYOUT.room.ceilingY - 0.4,
    );
    expect(calendar.y - calendar.height * 0.5).toBeGreaterThan(floorY);

    // Interactive Calendar & Timetable view switching + month navigation
    const sideBoards = createClassroomSideBoards();
    expect(sideBoards.getCalendarState().view).toBe('calendar');
    expect(sideBoards.getCalendarState().month).toBe(11);
    sideBoards.nextMonth();
    expect(sideBoards.getCalendarState().year).toBe(2027);
    expect(sideBoards.getCalendarState().month).toBe(0);
    sideBoards.prevMonth();
    expect(sideBoards.getCalendarState().year).toBe(2026);
    expect(sideBoards.getCalendarState().month).toBe(11);
    sideBoards.setCalendarView('timetable');
    expect(sideBoards.getCalendarState().view).toBe('timetable');
    sideBoards.dispose();
  });

  it('grounds plants and student furniture on floorY (-1.60) with Phase 8 proportions and aisles', () => {
    const plants = createClassroomPlants();
    const furniture = createClassroomFurniture({
      chairColor: 'teal',
      stationeryVariant: 0,
    });
    furniture.group.position.set(
      CLASSROOM_LAYOUT.furniture.rightDesktop.x,
      CLASSROOM_LAYOUT.furniture.rightDesktop.y,
      CLASSROOM_LAYOUT.furniture.rightDesktop.z,
    );
    plants.group.updateMatrixWorld(true);
    furniture.group.updateMatrixWorld(true);

    const plantBox = new THREE.Box3().setFromObject(plants.group);
    const furnBox = new THREE.Box3().setFromObject(furniture.group);
    expect(plantBox.min.y).toBeCloseTo(CLASSROOM_LAYOUT.room.floorY, 1);
    expect(furnBox.min.y).toBeCloseTo(CLASSROOM_LAYOUT.room.floorY, 2);

    // Desk & chair proportions match Phase 8 specification
    expect(FURNITURE_DIMENSIONS.desk.width).toBeCloseTo(1.2, 2);
    expect(FURNITURE_DIMENSIONS.desk.depth).toBeCloseTo(0.65, 2);
    expect(FURNITURE_DIMENSIONS.desk.height).toBeCloseTo(0.75, 2);
    expect(FURNITURE_DIMENSIONS.chair.seatHeight).toBeCloseTo(0.45, 2);
    expect(FURNITURE_DIMENSIONS.chair.overallHeight).toBeCloseTo(0.85, 2);

    // Walking aisles & Sasha clearance
    const { rightDesktop, rightOuterRow1, rightRow2Inner, leftDesktop } =
      CLASSROOM_LAYOUT.furniture;
    expect(rightDesktop.x - FURNITURE_DIMENSIONS.desk.width * 0.5).toBeGreaterThan(1.0);
    expect(leftDesktop.x + FURNITURE_DIMENSIONS.desk.width * 0.5).toBeLessThan(-1.0);
    expect(
      rightOuterRow1.x - rightDesktop.x - FURNITURE_DIMENSIONS.desk.width,
    ).toBeGreaterThanOrEqual(0.5);
    expect(rightRow2Inner.z - rightDesktop.z).toBeGreaterThanOrEqual(1.6);

    plants.dispose();
    furniture.dispose();
  });

  it('connects walls, floor, ceiling, and oak beams cleanly inside room boundaries', () => {
    const env = createClassroomEnvironment();
    env.group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(env.group);

    expect(box.min.x).toBeGreaterThanOrEqual(CLASSROOM_LAYOUT.room.leftX - 0.03);
    expect(box.max.x).toBeLessThanOrEqual(CLASSROOM_LAYOUT.room.rightX + 0.03);
    expect(box.min.y).toBeCloseTo(CLASSROOM_LAYOUT.room.floorY - 0.012, 2);
    expect(box.max.y).toBeCloseTo(CLASSROOM_LAYOUT.room.ceilingY, 2);
    expect(box.min.z).toBeGreaterThanOrEqual(CLASSROOM_LAYOUT.room.rearZ - 0.05);

    env.dispose();
  });

  it('frames central board and side walls cleanly across all 4 responsive viewports', () => {
    const desktop = getCameraConfig('desktop', 1920 / 1080);
    const laptop = getCameraConfig('desktop', 1440 / 900);
    const tablet = getCameraConfig('tablet', 768 / 1024);
    const mobile = getCameraConfig('mobile', 390 / 844);

    expect(desktop.fov).toBeLessThanOrEqual(50);
    expect(laptop.basePos.z).toBeGreaterThan(desktop.basePos.z);
    expect(tablet.fov).toBeGreaterThan(desktop.fov);
    expect(mobile.fov).toBeLessThanOrEqual(66);
    expect(mobile.basePos.z).toBeGreaterThanOrEqual(10);
  });

  it('centers EducationalBoard at x=0 and clears the ±3.55m front-wall oak beams', () => {
    const board = createEducationalBoard();
    board.group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(board.group);
    const center = new THREE.Vector3();
    box.getCenter(center);

    expect(center.x).toBeCloseTo(0, 2);
    // Front-wall oak beams at ±3.55m (width 0.24m) have inner faces at ±3.43m
    expect(box.min.x).toBeGreaterThan(-3.43);
    expect(box.max.x).toBeLessThan(3.43);
    expect(box.min.y).toBeGreaterThan(CLASSROOM_LAYOUT.room.floorY);
    expect(box.max.y).toBeLessThan(CLASSROOM_LAYOUT.room.ceilingY - 0.34);

    board.dispose();
  });

  it('keeps left and right side walls free of concept boards while preserving left window', () => {
    expect('leftMathTrig' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('leftMathCoord' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('rightPhysicsMech' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect('rightPhysicsWaves' in CLASSROOM_LAYOUT.boards).toBe(false);
    expect(CLASSROOM_LAYOUT.window.x).toBe(CLASSROOM_LAYOUT.room.leftX);
  });
});
