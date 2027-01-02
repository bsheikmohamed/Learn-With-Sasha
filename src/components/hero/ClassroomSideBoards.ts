/**
 * ClassroomSideBoards — Architectural Wall Boards, Interactive Calendar & Shelf Accessories
 *
 * Implements the domain-specific classroom panels with exact wall placement:
 *   1. Front-Right Wall: Enlarged Interactive Calendar + Timetable (below WallLogo)
 *   2. Left Side Wall:   2 Mathematics Educational Boards (Trigonometry & Coordinate Geometry)
 *   3. Right Side Wall:  2 Physics Educational Boards (Mechanics/Forces & Waves/Circuits)
 *   4. Bookshelf Top:    Classroom Globe + Storage Box + Stationery Accent
 */
import * as THREE from 'three';
import { CLASSROOM_LAYOUT } from './classroomLayout';

export type CalendarViewMode = 'calendar' | 'timetable';

export interface CalendarBoardState {
  view: CalendarViewMode;
  year: number;
  month: number; // 0-indexed (0 = Jan, 11 = Dec)
  hoveredControl: string | null;
}

export interface CalendarControlAction {
  id: 'tab-calendar' | 'tab-timetable' | 'cal-prev' | 'cal-next' | 'cal-open';
}

export interface ClassroomSideBoardsHandle {
  group: THREE.Group;
  calendarHitTargets: THREE.Mesh[];
  getCalendarState: () => CalendarBoardState;
  setCalendarView: (view: CalendarViewMode) => void;
  prevMonth: () => void;
  nextMonth: () => void;
  setCalendarHoveredControl: (id: string | null) => void;
  subscribeCalendar: (listener: (state: CalendarBoardState) => void) => () => void;
  dispose: () => void;
}

function createOakFrameMaterial(disposables: Array<{ dispose: () => void }>) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#C89866';
    ctx.fillRect(0, 0, 256, 128);
    for (let y = 0; y < 128; y += 3) {
      const w = Math.sin(y * 0.22) * 0.5 + 0.5;
      ctx.fillStyle = `rgba(110, 68, 30, ${0.06 + w * 0.08})`;
      ctx.fillRect(0, y, 256, 2);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.68,
    metalness: 0.04,
  });
  disposables.push(tex, mat);
  return mat;
}

function buildFramedPanel(
  width: number,
  height: number,
  tex: THREE.CanvasTexture,
  oakMat: THREE.Material,
  disposables: Array<{ dispose: () => void }>,
): THREE.Group {
  const panel = new THREE.Group();
  const depth = 0.045;
  const border = 0.055;

  const backingGeo = new THREE.BoxGeometry(width, height, depth);
  const backingMat = new THREE.MeshStandardMaterial({
    color: 0xf7f2eb,
    roughness: 0.82,
    metalness: 0.04,
  });
  const backing = new THREE.Mesh(backingGeo, backingMat);
  backing.castShadow = true;
  backing.receiveShadow = true;

  const faceGeo = new THREE.PlaneGeometry(width - border * 2, height - border * 2);
  const faceMat = new THREE.MeshStandardMaterial({
    map: tex,
    roughness: 0.72,
    metalness: 0.02,
  });
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.z = depth * 0.5 + 0.002;
  face.receiveShadow = true;

  // 4 oak frame rails
  const hRailGeo = new THREE.BoxGeometry(width + 0.02, border, depth + 0.018);
  const vRailGeo = new THREE.BoxGeometry(
    border,
    height - border * 2 + 0.02,
    depth + 0.018,
  );

  const topRail = new THREE.Mesh(hRailGeo, oakMat);
  topRail.position.set(0, height * 0.5 - border * 0.5, 0.005);
  const botRail = new THREE.Mesh(hRailGeo, oakMat);
  botRail.position.set(0, -height * 0.5 + border * 0.5, 0.005);
  const leftRail = new THREE.Mesh(vRailGeo, oakMat);
  leftRail.position.set(-width * 0.5 + border * 0.5, 0, 0.005);
  const rightRail = new THREE.Mesh(vRailGeo, oakMat);
  rightRail.position.set(width * 0.5 - border * 0.5, 0, 0.005);

  panel.add(backing, face, topRail, botRail, leftRail, rightRail);
  disposables.push(backingGeo, backingMat, faceGeo, faceMat, hRailGeo, vRailGeo, tex);
  return panel;
}

function makeCanvas(w = 1024, h = 640): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#FFFDF9';
    ctx.fillRect(0, 0, w, h);

    // Subtle architectural border
    ctx.strokeStyle = '#E6DFD5';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, w - 36, h - 36);
  }
  return [canvas, ctx as CanvasRenderingContext2D];
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const MONTH_NAMES = [
  'JANUARY',
  'FEBRUARY',
  'MARCH',
  'APRIL',
  'MAY',
  'JUNE',
  'JULY',
  'AUGUST',
  'SEPTEMBER',
  'OCTOBER',
  'NOVEMBER',
  'DECEMBER',
] as const;

const CAL_CANVAS_W = 1024;
const CAL_CANVAS_H = 720;

interface CalendarRectControl {
  id: CalendarControlAction['id'];
  x: number;
  y: number;
  w: number;
  h: number;
}

const CALENDAR_CONTROLS: ReadonlyArray<CalendarRectControl> = [
  { id: 'tab-calendar', x: 562, y: 44, w: 142, h: 52 },
  { id: 'tab-timetable', x: 712, y: 44, w: 148, h: 52 },
  { id: 'cal-prev', x: 874, y: 44, w: 50, h: 52 },
  { id: 'cal-next', x: 932, y: 44, w: 50, h: 52 },
];

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function paintCalendarBoard(canvas: HTMLCanvasElement, state: CalendarBoardState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = CAL_CANVAS_W;
  const h = CAL_CANVAS_H;

  // Clean white display surface + subtle architectural border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#E6DFD5';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, w - 36, h - 36);

  // Header band
  ctx.fillStyle = '#FF7A00';
  drawRoundedRect(ctx, 26, 26, w - 52, 88, 12);
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 34px system-ui, sans-serif';
  const heading =
    state.view === 'calendar'
      ? `${MONTH_NAMES[state.month]} ${state.year}`
      : 'CLASSROOM TIMETABLE';
  ctx.fillText(heading, 50, 70);

  // View Switcher Tabs inside header: Calendar | Timetable
  const drawTab = (
    id: 'tab-calendar' | 'tab-timetable',
    label: string,
    x: number,
    y: number,
    bw: number,
    bh: number,
    active: boolean,
  ) => {
    const hovered = state.hoveredControl === id;
    ctx.fillStyle = active
      ? '#FFFFFF'
      : hovered
        ? 'rgba(255, 255, 255, 0.28)'
        : 'rgba(255, 255, 255, 0.16)';
    drawRoundedRect(ctx, x, y, bw, bh, 10);
    ctx.fill();
    if (!active) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = active ? '#E86500' : '#FFFFFF';
    ctx.font = '800 21px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + bw * 0.5, y + bh * 0.5 + 1);
  };

  drawTab('tab-calendar', 'Calendar', 562, 44, 142, 52, state.view === 'calendar');
  drawTab('tab-timetable', 'Timetable', 712, 44, 148, 52, state.view === 'timetable');

  // Prev / Next Month Controls in header
  if (state.view === 'calendar') {
    for (const [id, sym, x] of [
      ['cal-prev', '‹', 874],
      ['cal-next', '›', 932],
    ] as const) {
      const hovered = state.hoveredControl === id;
      ctx.fillStyle = hovered ? '#FFFFFF' : 'rgba(255, 255, 255, 0.22)';
      drawRoundedRect(ctx, x, 44, 50, 52, 10);
      ctx.fill();
      ctx.fillStyle = hovered ? '#E86500' : '#FFFFFF';
      ctx.font = '800 32px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(sym, x + 25, 69);
    }
  }

  if (state.view === 'calendar') {
    const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
    const startX = 40;
    const gridW = w - 80;
    const cellW = gridW / 7;
    const cellH = 82;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5C4738';
    ctx.font = '800 21px system-ui, sans-serif';
    days.forEach((d, i) => {
      ctx.fillText(d, startX + i * cellW + cellW * 0.5, 152);
    });

    const firstDay = new Date(state.year, state.month, 1).getDay();
    const daysInMonth = new Date(state.year, state.month + 1, 0).getDate();
    const now = new Date();
    const highlightDay =
      state.year === 2026 && state.month === 11
        ? 30
        : state.year === now.getFullYear() && state.month === now.getMonth()
          ? now.getDate()
          : -1;

    for (let cell = 0; cell < 42; cell++) {
      const col = cell % 7;
      const row = Math.floor(cell / 7);
      const dayNum = cell - firstDay + 1;
      const x = startX + col * cellW;
      const y = 178 + row * cellH;
      const inMonth = dayNum >= 1 && dayNum <= daysInMonth;
      const isHighlight = inMonth && dayNum === highlightDay;

      ctx.fillStyle = isHighlight ? '#FF7A00' : inMonth ? '#FFFFFF' : '#F8FAFC';
      ctx.strokeStyle = isHighlight ? '#E86500' : '#CBD5E1';
      ctx.lineWidth = 2.4;
      drawRoundedRect(ctx, x + 4, y + 4, cellW - 8, cellH - 8, 8);
      ctx.fill();
      ctx.stroke();

      if (inMonth) {
        ctx.fillStyle = isHighlight ? '#FFFFFF' : '#1C1917';
        ctx.font = isHighlight
          ? '800 28px system-ui, sans-serif'
          : '800 25px system-ui, sans-serif';
        ctx.fillText(String(dayNum), x + cellW * 0.5, y + cellH * 0.5 + 2);
      }
    }
  } else {
    // TIMETABLE VIEW: structured weekday & time-slot grid + clean empty state
    const cols = ['TIME', 'MON', 'TUE', 'WED', 'THU', 'FRI'];
    const slots = ['09:00', '11:00', '14:00', '16:00'];
    const startX = 40;
    const timeColW = 124;
    const dayColW = (w - 80 - timeColW) / 5;
    const headerY = 140;
    const rowH = 114;

    // Column headers
    ctx.textAlign = 'center';
    ctx.font = '800 21px system-ui, sans-serif';
    cols.forEach((label, idx) => {
      const cx =
        idx === 0
          ? startX + timeColW * 0.5
          : startX + timeColW + (idx - 1) * dayColW + dayColW * 0.5;
      ctx.fillStyle = idx === 0 ? '#E86500' : '#3D2E22';
      ctx.fillText(label, cx, headerY + 22);
    });

    // Grid rows
    slots.forEach((slot, r) => {
      const y = 186 + r * rowH;
      ctx.fillStyle = '#FFF8F0';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, startX, y + 4, timeColW - 8, rowH - 10, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5C4738';
      ctx.font = '800 21px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(slot, startX + (timeColW - 8) * 0.5, y + rowH * 0.5);

      for (let c = 0; c < 5; c++) {
        const x = startX + timeColW + c * dayColW;
        ctx.fillStyle = '#FAFAFA';
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 2;
        drawRoundedRect(ctx, x + 4, y + 4, dayColW - 8, rowH - 10, 8);
        ctx.fill();
        ctx.stroke();
      }
    });

    // Polished empty-state overlay inside timetable grid
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#FFB15E';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 240, 326, 610, 174, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2A1F17';
    ctx.font = '800 28px system-ui, sans-serif';
    ctx.fillText('No scheduled sessions yet', 545, 392);

    ctx.fillStyle = '#5C4738';
    ctx.font = '600 20px system-ui, sans-serif';
    ctx.fillText('Your upcoming lessons and study blocks will appear here.', 545, 442);
  }
}

export function createClassroomSideBoards(): ClassroomSideBoardsHandle {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const oakMat = createOakFrameMaterial(disposables);
  const { boards, bookshelf } = CLASSROOM_LAYOUT;

  // 1. Right-wall Interactive Calendar + Timetable (flush to the right wall, x = +7)
  const calState: CalendarBoardState = {
    view: 'calendar',
    year: 2026,
    month: 11,
    hoveredControl: null,
  };
  const calListeners = new Set<(state: CalendarBoardState) => void>();
  const calCanvas = document.createElement('canvas');
  calCanvas.width = CAL_CANVAS_W;
  calCanvas.height = CAL_CANVAS_H;
  paintCalendarBoard(calCanvas, calState);

  const calTex = new THREE.CanvasTexture(calCanvas);
  calTex.colorSpace = THREE.SRGBColorSpace;
  calTex.anisotropy = 8;
  calTex.needsUpdate = true;

  const calPanel = buildFramedPanel(
    boards.calendar.width,
    boards.calendar.height,
    calTex,
    oakMat,
    disposables,
  );
  calPanel.position.set(boards.calendar.x, boards.calendar.y, boards.calendar.z);
  calPanel.rotation.y = -Math.PI / 2; // face into the room from the right wall
  group.add(calPanel);

  // Interactive 3D raycast hit targets on the Calendar header controls
  const calHitMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  disposables.push(calHitMat);

  const calendarHitTargets: THREE.Mesh[] = [];
  const calFaceW = boards.calendar.width - 0.11;
  const calFaceH = boards.calendar.height - 0.11;
  for (const ctrl of CALENDAR_CONTROLS) {
    const w3d = (ctrl.w / CAL_CANVAS_W) * calFaceW;
    const h3d = (ctrl.h / CAL_CANVAS_H) * calFaceH;
    const cx3d = ((ctrl.x + ctrl.w * 0.5) / CAL_CANVAS_W - 0.5) * calFaceW;
    const cy3d = (0.5 - (ctrl.y + ctrl.h * 0.5) / CAL_CANVAS_H) * calFaceH;
    const hitGeo = new THREE.PlaneGeometry(w3d, h3d);
    const hitMesh = new THREE.Mesh(hitGeo, calHitMat);
    hitMesh.position.set(cx3d, cy3d, boards.calendar.depth * 0.5 + 0.012);
    hitMesh.userData.calendarAction = { id: ctrl.id } satisfies CalendarControlAction;
    calPanel.add(hitMesh);
    calendarHitTargets.push(hitMesh);
    disposables.push(hitGeo);
  }

  // Body hit target for opening expanded accessible Calendar/Timetable view
  const calBodyGeo = new THREE.PlaneGeometry(calFaceW, calFaceH - 0.25);
  const calBodyHit = new THREE.Mesh(calBodyGeo, calHitMat);
  calBodyHit.position.set(0, -0.1, boards.calendar.depth * 0.5 + 0.008);
  calBodyHit.userData.calendarAction = { id: 'cal-open' } satisfies CalendarControlAction;
  calPanel.add(calBodyHit);
  calendarHitTargets.push(calBodyHit);
  disposables.push(calBodyGeo);

  const getCalendarState = (): CalendarBoardState => ({ ...calState });
  const redrawCalendar = () => {
    paintCalendarBoard(calCanvas, calState);
    calTex.needsUpdate = true;
    const snap = getCalendarState();
    calListeners.forEach((l) => l(snap));
  };

  // 2. Bookshelf Top Accessories (grounded flush on bookshelf.topY = +0.92)
  const shelfTopGroup = new THREE.Group();
  shelfTopGroup.position.set(bookshelf.x, bookshelf.topY, bookshelf.z);

  const globeStandMat = new THREE.MeshStandardMaterial({
    color: 0xe86500,
    roughness: 0.35,
    metalness: 0.55,
  });
  const globeSphereMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.45,
    metalness: 0.1,
  });
  const boxMat = new THREE.MeshStandardMaterial({
    color: 0x2a9d8f,
    roughness: 0.65,
    metalness: 0.05,
  });

  const baseGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.03, 18);
  const stemGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.14, 10);
  const sphereGeo = new THREE.SphereGeometry(0.14, 20, 16);
  const arcGeo = new THREE.TorusGeometry(0.155, 0.012, 8, 24, Math.PI * 1.15);

  const gBase = new THREE.Mesh(baseGeo, globeStandMat);
  gBase.position.set(0, 0.015, -0.35);
  const gStem = new THREE.Mesh(stemGeo, globeStandMat);
  gStem.position.set(0, 0.09, -0.35);
  const gSphere = new THREE.Mesh(sphereGeo, globeSphereMat);
  gSphere.position.set(0, 0.25, -0.35);
  const gArc = new THREE.Mesh(arcGeo, globeStandMat);
  gArc.position.set(0, 0.25, -0.35);
  gArc.rotation.z = -Math.PI * 0.55;

  const storageGeo = new THREE.BoxGeometry(0.32, 0.22, 0.34);
  const storageBox = new THREE.Mesh(storageGeo, boxMat);
  storageBox.position.set(0, 0.11, 0.32);
  storageBox.castShadow = true;

  shelfTopGroup.add(gBase, gStem, gSphere, gArc, storageBox);
  group.add(shelfTopGroup);

  disposables.push(
    globeStandMat,
    globeSphereMat,
    boxMat,
    baseGeo,
    stemGeo,
    sphereGeo,
    arcGeo,
    storageGeo,
  );

  return {
    group,
    calendarHitTargets,
    getCalendarState,
    setCalendarView: (view: CalendarViewMode) => {
      if (calState.view === view) return;
      calState.view = view;
      redrawCalendar();
    },
    prevMonth: () => {
      calState.view = 'calendar';
      if (calState.month === 0) {
        calState.month = 11;
        calState.year -= 1;
      } else {
        calState.month -= 1;
      }
      redrawCalendar();
    },
    nextMonth: () => {
      calState.view = 'calendar';
      if (calState.month === 11) {
        calState.month = 0;
        calState.year += 1;
      } else {
        calState.month += 1;
      }
      redrawCalendar();
    },
    setCalendarHoveredControl: (id: string | null) => {
      if (calState.hoveredControl === id) return;
      calState.hoveredControl = id;
      paintCalendarBoard(calCanvas, calState);
      calTex.needsUpdate = true;
    },
    subscribeCalendar: (listener) => {
      calListeners.add(listener);
      listener(getCalendarState());
      return () => {
        calListeners.delete(listener);
      };
    },
    dispose: () => {
      calListeners.clear();
      disposables.forEach((d) => d.dispose());
    },
  };
}
