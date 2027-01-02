/**
 * HeroScene (Level 1 Foundation) — Coherent 3D structural classroom behind
 * the original Sasha GLB model (SashaStage at z-index 2).
 *
 * Includes all 9 required structural elements (left/right/rear walls, floor,
 * ceiling, educational board, notice board, desk, bench) in #FF7A00, #E86500,
 * #FFF8F0, #FFFFFF. No particle effects or complex math patterns yet.
 */
import { memo, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  getViewportTier,
  type SharedDustUniforms,
  type ViewportTier,
} from './PixelDustSystem';
import { boot } from '../../lib/boot';
import { createClassroomEnvironment } from './ClassroomEnvironment';
import { createEducationalBoard } from './EducationalBoard';
import type { NoticeBoardState, NoticeControlAction } from './mathConcepts';
import { createClassroomBookshelf } from './ClassroomBookshelf';
import { createClassroomCourseBooks } from './ClassroomCourseBooks';
import type { CourseBookSpec } from './courseCatalog';
import { createClassroomFurniture } from './ClassroomFurniture';
import { createClassroomPlants } from './ClassroomPlants';
import { createClassroomWindow } from './ClassroomWindow';
import { createClassroomWallLogo } from './ClassroomWallLogo';
import {
  createClassroomSideBoards,
  type CalendarBoardState,
  type CalendarControlAction,
  type CalendarViewMode,
} from './ClassroomSideBoards';
import { CLASSROOM_LAYOUT } from './classroomLayout';
import { createNumericalArchitecture } from './NumericalArchitecture';
import { CameraController } from './CameraController';

function WebGLFallback() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden bg-[#FFF8F0]"
    >
      <svg
        viewBox="0 0 1200 720"
        className="w-full h-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <rect width="1200" height="720" fill="#FFF8F0" />
        <rect x="0" y="0" width="1200" height="460" fill="#FFFFFF" />
        <line x1="0" y1="460" x2="1200" y2="460" stroke="#FF7A00" strokeWidth="4" />
        <rect
          x="330"
          y="100"
          width="540"
          height="260"
          rx="12"
          fill="#FFFFFF"
          stroke="#FF7A00"
          strokeWidth="6"
        />
        <text
          x="600"
          y="235"
          textAnchor="middle"
          fill="#FF7A00"
          fontSize="40"
          fontWeight="800"
          fontFamily="system-ui, sans-serif"
        >
          LEARN WITH SASHA
        </text>
      </svg>
    </div>
  );
}

export interface NoticeBoardControlsHandle {
  prev: () => void;
  next: () => void;
  togglePause: () => void;
}

export interface CalendarBoardControlsHandle {
  setView: (view: CalendarViewMode) => void;
  prevMonth: () => void;
  nextMonth: () => void;
}

interface HeroSceneProps {
  heroRef: React.RefObject<HTMLElement | null>;
  noticeControlsRef?: React.MutableRefObject<NoticeBoardControlsHandle | null>;
  onNoticeStateChange?: (state: NoticeBoardState) => void;
  calendarControlsRef?: React.MutableRefObject<CalendarBoardControlsHandle | null>;
  onCalendarStateChange?: (state: CalendarBoardState) => void;
  onCalendarOpen?: () => void;
  onCourseHover?: (course: CourseBookSpec | null) => void;
  onCourseSelect?: (course: CourseBookSpec) => void;
  focusedCourseId?: string | null;
  selectedCourseId?: string | null;
  navigatingCourseId?: string | null;
}

const HeroScene = memo(function HeroScene({
  heroRef,
  noticeControlsRef,
  onNoticeStateChange,
  calendarControlsRef,
  onCalendarStateChange,
  onCalendarOpen,
  onCourseHover,
  onCourseSelect,
  focusedCourseId = null,
  selectedCourseId = null,
  navigatingCourseId = null,
}: HeroSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const noticeStateCbRef = useRef(onNoticeStateChange);
  noticeStateCbRef.current = onNoticeStateChange;
  const calendarStateCbRef = useRef(onCalendarStateChange);
  calendarStateCbRef.current = onCalendarStateChange;
  const calendarOpenCbRef = useRef(onCalendarOpen);
  calendarOpenCbRef.current = onCalendarOpen;
  const courseHoverCbRef = useRef(onCourseHover);
  courseHoverCbRef.current = onCourseHover;
  const courseSelectCbRef = useRef(onCourseSelect);
  courseSelectCbRef.current = onCourseSelect;
  const bookUiRef = useRef({
    focusedId: focusedCourseId,
    selectedId: selectedCourseId,
    navigatingId: navigatingCourseId,
  });
  bookUiRef.current = {
    focusedId: focusedCourseId,
    selectedId: selectedCourseId,
    navigatingId: navigatingCourseId,
  };
  const renderOnceRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    renderOnceRef.current?.();
  }, [focusedCourseId, selectedCourseId, navigatingCourseId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reducedMotion = Boolean(motionQuery?.matches);

    const tier = getViewportTier(window.innerWidth);
    const isLowCapability =
      tier === 'mobile' ||
      (typeof navigator !== 'undefined' &&
        navigator.hardwareConcurrency > 0 &&
        navigator.hardwareConcurrency <= 4 &&
        window.innerWidth < 1280);
    const highDetail = !isLowCapability;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: tier !== 'mobile',
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      boot.sceneReady(false);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, tier === 'mobile' ? 1.5 : 2);
    const width = canvas.clientWidth || window.innerWidth;
    const height = Math.max(1, canvas.clientHeight || window.innerHeight);

    renderer.setClearColor(0xfff8f0, 1);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = tier !== 'mobile';
    renderer.shadowMap.type = THREE.PCFShadowMap; // PCFSoft is deprecated and falls back to this anyway

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xfff8f0, 0.014);

    // Bright daytime classroom illumination: warm ambient + sky-to-floor bounce
    const ambientLight = new THREE.AmbientLight(0xfffaf3, 0.22);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xf4f8ff, 0xf0dcc0, 0.86);
    scene.add(hemiLight);

    // Soft ceiling key light with high-density soft contact shadows
    const keyLight = new THREE.DirectionalLight(0xfffaf2, 1.05);
    keyLight.position.set(1.8, 7.6, 5.4);
    if (tier !== 'mobile') {
      keyLight.castShadow = true;
      const shadowRes = tier === 'desktop' ? 2048 : 1024;
      keyLight.shadow.mapSize.set(shadowRes, shadowRes);
      keyLight.shadow.camera.near = 1.5;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -6.8;
      keyLight.shadow.camera.right = 6.8;
      keyLight.shadow.camera.top = 5.4;
      keyLight.shadow.camera.bottom = -3.2;
      keyLight.shadow.bias = -0.00025;
      keyLight.shadow.normalBias = 0.016;
      keyLight.shadow.radius = 3.2;
    }
    scene.add(keyLight);

    // Natural daylight streaming in from the left architectural window
    const windowDaylight = new THREE.DirectionalLight(0xfffcf5, 0.72);
    windowDaylight.position.set(-6.6, 2.5, -3.6);
    windowDaylight.target.position.set(1.4, -0.8, 0.6);
    scene.add(windowDaylight, windowDaylight.target);

    // Subtle ceiling illumination & opposite-side fill to reveal architectural relief
    const fillLight = new THREE.DirectionalLight(0xfff5ea, 0.42);
    fillLight.position.set(5.4, 3.8, 3.2);
    scene.add(fillLight);

    if (tier !== 'mobile') {
      const ceilingFill = new THREE.PointLight(0xfffaf0, 0.42, 14, 1.4);
      ceilingFill.position.set(0, 3.9, -0.4);
      scene.add(ceilingFill);

      const rimLight = new THREE.DirectionalLight(0xffe9d2, 0.2);
      rimLight.position.set(-3.2, 4.8, -2.5);
      scene.add(rimLight);
    }

    // Controlled warm-orange architectural accent lights (no glare or oversaturation)
    if (tier !== 'mobile') {
      const boardAccent = new THREE.PointLight(0xff9a3c, 0.52, 7.2, 1.8);
      boardAccent.position.set(0, 3.55, -3.9);
      const noticeAccent = new THREE.PointLight(0xffb15e, 0.36, 6.4, 1.8);
      noticeAccent.position.set(-5.22, 2.9, -3.9);
      const furnitureAccent = new THREE.PointLight(0xff9d42, 0.36, 6.5, 1.8);
      furnitureAccent.position.set(2.58, 0.25, 1.78);
      scene.add(boardAccent, noticeAccent, furnitureAccent);
    }

    const cameraCtrl = new CameraController(width / height, tier);

    const env = createClassroomEnvironment();
    const classroomWindow = createClassroomWindow(tier !== 'mobile', highDetail);
    const wallLogo = createClassroomWallLogo(highDetail);
    const sideBoards = createClassroomSideBoards();
    const plants = createClassroomPlants();
    const bookshelf = createClassroomBookshelf(highDetail);
    const courseBooks = createClassroomCourseBooks(bookshelf, highDetail);
    const board = createEducationalBoard();
    const furniture = createClassroomFurniture({
      chairColor: 'teal',
      stationeryVariant: 0,
      chairOffsetX: -0.02,
      chairYaw: 0.04,
    });
    furniture.group.rotation.y = -0.06;

    const rightOuterRow1 = createClassroomFurniture({
      chairColor: 'orange',
      stationeryVariant: 1,
      chairOffsetX: 0.03,
      chairYaw: -0.05,
    });
    rightOuterRow1.group.rotation.y = -0.08;
    rightOuterRow1.group.position.set(
      CLASSROOM_LAYOUT.furniture.rightOuterRow1.x,
      CLASSROOM_LAYOUT.furniture.rightOuterRow1.y,
      CLASSROOM_LAYOUT.furniture.rightOuterRow1.z,
    );

    const rightRow2Inner = createClassroomFurniture({
      chairColor: 'orange',
      stationeryVariant: 2,
      chairOffsetX: 0.02,
      chairYaw: -0.04,
    });
    rightRow2Inner.group.rotation.y = -0.06;
    rightRow2Inner.group.position.set(
      CLASSROOM_LAYOUT.furniture.rightRow2Inner.x,
      CLASSROOM_LAYOUT.furniture.rightRow2Inner.y,
      CLASSROOM_LAYOUT.furniture.rightRow2Inner.z,
    );

    const rightRow2Outer = createClassroomFurniture({
      chairColor: 'teal',
      stationeryVariant: 0,
      chairOffsetX: -0.03,
      chairYaw: 0.05,
    });
    rightRow2Outer.group.rotation.y = -0.08;
    rightRow2Outer.group.position.set(
      CLASSROOM_LAYOUT.furniture.rightRow2Outer.x,
      CLASSROOM_LAYOUT.furniture.rightRow2Outer.y,
      CLASSROOM_LAYOUT.furniture.rightRow2Outer.z,
    );

    const leftFurniture = createClassroomFurniture({
      chairColor: 'teal',
      stationeryVariant: 1,
      chairOffsetX: 0.02,
      chairYaw: -0.04,
    });
    leftFurniture.group.rotation.y = 0.06;

    const leftOuterRow1 = createClassroomFurniture({
      chairColor: 'teal',
      stationeryVariant: 2,
      chairOffsetX: -0.02,
      chairYaw: 0.04,
    });
    leftOuterRow1.group.rotation.y = 0.08;
    leftOuterRow1.group.position.set(
      CLASSROOM_LAYOUT.furniture.leftOuterRow1.x,
      CLASSROOM_LAYOUT.furniture.leftOuterRow1.y,
      CLASSROOM_LAYOUT.furniture.leftOuterRow1.z,
    );

    const sharedDustUniforms: SharedDustUniforms = {
      uTime: { value: 0 },
      uProgress: { value: reducedMotion ? 1 : 0 },
      uScrollDissolve: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uPixelRatio: { value: dpr },
    };
    const numericalArch = createNumericalArchitecture(sharedDustUniforms, tier);
    furniture.group.add(numericalArch.furniturePoints);

    const applyResponsivePlacement = (
      _vpW: number,
      _vpH: number,
      vpTier: ViewportTier,
    ) => {
      wallLogo.group.position.set(
        CLASSROOM_LAYOUT.boards.wallLogo.x,
        CLASSROOM_LAYOUT.boards.wallLogo.y,
        CLASSROOM_LAYOUT.boards.wallLogo.z,
      );
      wallLogo.group.scale.setScalar(CLASSROOM_LAYOUT.boards.wallLogo.scale);
      const rightPos =
        vpTier === 'mobile'
          ? CLASSROOM_LAYOUT.furniture.rightMobile
          : CLASSROOM_LAYOUT.furniture.rightDesktop;
      furniture.group.position.set(rightPos.x, rightPos.y, rightPos.z);
      rightOuterRow1.group.visible = vpTier === 'desktop';
      rightRow2Inner.group.visible = vpTier !== 'mobile';
      rightRow2Outer.group.visible = vpTier === 'desktop';
      leftFurniture.group.visible = vpTier === 'desktop';
      leftOuterRow1.group.visible = vpTier === 'desktop';
      leftFurniture.group.position.set(
        CLASSROOM_LAYOUT.furniture.leftDesktop.x,
        CLASSROOM_LAYOUT.furniture.leftDesktop.y,
        CLASSROOM_LAYOUT.furniture.leftDesktop.z,
      );
      wallLogo.group.updateMatrixWorld(true);
      furniture.group.updateMatrixWorld(true);
      rightOuterRow1.group.updateMatrixWorld(true);
      rightRow2Inner.group.updateMatrixWorld(true);
      rightRow2Outer.group.updateMatrixWorld(true);
      leftFurniture.group.updateMatrixWorld(true);
      leftOuterRow1.group.updateMatrixWorld(true);
    };

    applyResponsivePlacement(width, height, tier);

    scene.add(
      env.group,
      classroomWindow.group,
      wallLogo.group,
      sideBoards.group,
      plants.group,
      bookshelf.group,
      board.group,
      furniture.group,
      rightOuterRow1.group,
      rightRow2Inner.group,
      rightRow2Outer.group,
      leftFurniture.group,
      leftOuterRow1.group,
      numericalArch.roomPoints,
    );

    // Freeze static architectural matrices to avoid per-frame matrix updates
    for (const staticGroup of [
      env.group,
      board.group,
      classroomWindow.group,
      wallLogo.group,
      sideBoards.group,
      bookshelf.group,
    ]) {
      staticGroup.updateMatrixWorld(true);
      staticGroup.traverse((obj) => {
        obj.matrixAutoUpdate = false;
      });
    }
    // Attach interactive course books after freezing bookshelf structure
    bookshelf.group.add(courseBooks.group);

    let pointerTargetX = 0;
    let pointerTargetY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let scrollTarget = 0;
    let scrollCurrent = 0;
    let inViewport = true;
    let rafId = 0;
    let isRunning = false;

    const updateScroll = () => {
      const heroEl = heroRef.current;
      if (!heroEl) {
        scrollTarget = Math.min(
          1,
          Math.max(0, window.scrollY / Math.max(1, window.innerHeight)),
        );
        return;
      }
      const rect = heroEl.getBoundingClientRect();
      const totalTravel = Math.max(1, rect.height);
      scrollTarget = Math.min(1, Math.max(0, -rect.top / totalTravel));
    };

    const raycaster = new THREE.Raycaster();
    const rayNdc = new THREE.Vector2();
    const bookHitTargets = courseBooks.books.map((b) => b.hitTarget);
    const bookById = new Map(courseBooks.books.map((b) => [b.spec.id, b]));
    const noticeHitTargets = board.controlHitTargets;
    const calendarHitTargets = sideBoards.calendarHitTargets;
    const plantHitTargets = plants.hitTargets;
    let hoveredCourseId: string | null = null;
    let hoveredNoticeId: string | null = null;
    let hoveredCalendarId: string | null = null;
    let pointerDownPos: { x: number; y: number } | null = null;

    const isInteractiveDomTarget = (target: EventTarget | null) =>
      target instanceof Element &&
      Boolean(
        target.closest(
          'a, button, input, select, textarea, [role="button"], [role="region"], [role="dialog"]',
        ),
      );

    const setRayFromClient = (clientX: number, clientY: number) => {
      if (scrollCurrent > 0.35 || !inViewport) return false;
      const rect = canvas.getBoundingClientRect();
      if (
        clientX < rect.left ||
        clientX > rect.right ||
        clientY < rect.top ||
        clientY > rect.bottom
      ) {
        return false;
      }
      rayNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      rayNdc.y = -((clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1;
      raycaster.setFromCamera(rayNdc, cameraCtrl.instance);
      return true;
    };

    const pickBookAt = (clientX: number, clientY: number) => {
      if (!setRayFromClient(clientX, clientY)) return null;
      const hits = raycaster.intersectObjects(bookHitTargets, false);
      const courseId = hits[0]?.object?.userData?.courseId as string | undefined;
      return courseId ? (bookById.get(courseId) ?? null) : null;
    };

    const pickNoticeControlAt = (clientX: number, clientY: number) => {
      if (!setRayFromClient(clientX, clientY)) return null;
      const hits = raycaster.intersectObjects(noticeHitTargets, false);
      return (
        (hits[0]?.object?.userData?.noticeAction as NoticeControlAction | undefined) ??
        null
      );
    };

    const pickCalendarControlAt = (clientX: number, clientY: number) => {
      if (!setRayFromClient(clientX, clientY)) return null;
      const hits = raycaster.intersectObjects(calendarHitTargets, false);
      return (
        (hits[0]?.object?.userData?.calendarAction as
          CalendarControlAction | undefined) ?? null
      );
    };

    const pickPlantAt = (clientX: number, clientY: number) => {
      if (!setRayFromClient(clientX, clientY)) return null;
      const hits = raycaster.intersectObjects(plantHitTargets, false);
      const idx = hits[0]?.object?.userData?.plantIndex as number | undefined;
      return typeof idx === 'number' ? idx : null;
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerTargetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerTargetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;

      if (e.pointerType !== 'mouse') return;
      const domBlocked = isInteractiveDomTarget(e.target);

      const plantIdx = domBlocked ? null : pickPlantAt(e.clientX, e.clientY);
      if (plantIdx !== null) {
        plants.triggerBreeze(plantIdx, 0.95);
      }

      const noticeAction = domBlocked ? null : pickNoticeControlAt(e.clientX, e.clientY);
      const nextNoticeId = noticeAction?.id ?? null;
      if (nextNoticeId !== hoveredNoticeId) {
        hoveredNoticeId = nextNoticeId;
        board.setHoveredControl(nextNoticeId);
      }

      const calAction =
        domBlocked || noticeAction ? null : pickCalendarControlAt(e.clientX, e.clientY);
      const nextCalId = calAction?.id ?? null;
      if (nextCalId !== hoveredCalendarId) {
        hoveredCalendarId = nextCalId;
        sideBoards.setCalendarHoveredControl(nextCalId);
      }

      const picked =
        domBlocked || noticeAction || calAction ? null : pickBookAt(e.clientX, e.clientY);
      const nextId = picked?.spec.id ?? null;
      if (nextId !== hoveredCourseId) {
        hoveredCourseId = nextId;
        courseHoverCbRef.current?.(picked?.spec ?? null);
      }
      document.body.style.cursor = picked || noticeAction || calAction ? 'pointer' : '';
    };

    const onPointerDown = (e: PointerEvent) => {
      if (isInteractiveDomTarget(e.target)) {
        pointerDownPos = null;
        return;
      }
      const plantIdx = pickPlantAt(e.clientX, e.clientY);
      if (plantIdx !== null) {
        plants.triggerBreeze(plantIdx, 1.0);
      }
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!pointerDownPos) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      pointerDownPos = null;
      if (dist > 8 || isInteractiveDomTarget(e.target)) return;

      const noticeAction = pickNoticeControlAt(e.clientX, e.clientY);
      if (noticeAction) {
        if (noticeAction.type === 'select') board.selectConcept(noticeAction.index);
        else if (noticeAction.type === 'prev') board.prev();
        else if (noticeAction.type === 'togglePause') board.togglePause();
        else if (noticeAction.type === 'next') board.next();
        return;
      }

      const calAction = pickCalendarControlAt(e.clientX, e.clientY);
      if (calAction) {
        if (calAction.id === 'tab-calendar') sideBoards.setCalendarView('calendar');
        else if (calAction.id === 'tab-timetable')
          sideBoards.setCalendarView('timetable');
        else if (calAction.id === 'cal-prev') sideBoards.prevMonth();
        else if (calAction.id === 'cal-next') sideBoards.nextMonth();
        else if (calAction.id === 'cal-open') calendarOpenCbRef.current?.();
        return;
      }

      const picked = pickBookAt(e.clientX, e.clientY);
      if (picked) {
        courseSelectCbRef.current?.(picked.spec);
      }
    };

    const onPointerLeave = () => {
      pointerTargetX = 0;
      pointerTargetY = 0;
      if (hoveredNoticeId !== null) {
        hoveredNoticeId = null;
        board.setHoveredControl(null);
      }
      if (hoveredCalendarId !== null) {
        hoveredCalendarId = null;
        sideBoards.setCalendarHoveredControl(null);
      }
      if (hoveredCourseId !== null) {
        hoveredCourseId = null;
        courseHoverCbRef.current?.(null);
      }
      document.body.style.cursor = '';
    };

    const onResize = () => {
      const w = canvas.clientWidth || window.innerWidth;
      const h = Math.max(1, canvas.clientHeight || window.innerHeight);
      const nextTier = getViewportTier(window.innerWidth);
      const nextDpr = Math.min(
        window.devicePixelRatio || 1,
        nextTier === 'mobile' ? 1.5 : 2,
      );
      renderer.setPixelRatio(nextDpr);
      renderer.setSize(w, h, false);
      renderer.shadowMap.enabled = nextTier !== 'mobile';
      applyResponsivePlacement(w, h, nextTier);
      sharedDustUniforms.uPixelRatio.value = nextDpr;
      cameraCtrl.resize(w / h, nextTier);
      if (reducedMotion) {
        board.update(0, true);
        renderer.render(scene, cameraCtrl.instance);
      }
    };

    let lastFrameTime = performance.now();
    let simTime = 0;

    let firstFrameSignalled = false;
    const renderFrame = (dt: number) => {
      if (!reducedMotion) {
        simTime += dt;
      }
      const scrollDamp = 1 - Math.exp(-6.5 * dt);
      const ptrDamp = 1 - Math.exp(-5.0 * dt);
      scrollCurrent += (scrollTarget - scrollCurrent) * scrollDamp;
      pointerX += (pointerTargetX - pointerX) * ptrDamp;
      pointerY += (pointerTargetY - pointerY) * ptrDamp;

      sharedDustUniforms.uTime.value = reducedMotion ? 0 : simTime;
      sharedDustUniforms.uProgress.value = reducedMotion ? 1 : Math.min(1, simTime / 2.2);
      sharedDustUniforms.uScrollDissolve.value = scrollCurrent;
      sharedDustUniforms.uPointer.value.set(pointerX, pointerY);

      board.update(dt, reducedMotion);
      if (scrollCurrent < 0.92) {
        classroomWindow.update(simTime, reducedMotion);
        plants.update(simTime, dt, reducedMotion);
      }
      courseBooks.setInteraction({
        hoveredId: hoveredCourseId,
        focusedId: bookUiRef.current.focusedId,
        selectedId: bookUiRef.current.selectedId,
        navigatingId: bookUiRef.current.navigatingId,
      });
      courseBooks.update(dt, reducedMotion);
      cameraCtrl.update(pointerX, pointerY, scrollCurrent, reducedMotion, dt);
      renderer.render(scene, cameraCtrl.instance);
      if (!firstFrameSignalled) {
        firstFrameSignalled = true;
        boot.sceneReady(true);
      }
    };

    renderOnceRef.current = () => {
      if (shadersReady && (reducedMotion || !isRunning)) {
        renderFrame(0);
      }
    };

    const tick = (now: number) => {
      if (!isRunning) return;
      const dt = Math.min(0.05, Math.max(0, (now - lastFrameTime) * 0.001));
      lastFrameTime = now;
      renderFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    };

    // Shaders are compiled off the main thread (KHR_parallel_shader_compile)
    // BEFORE the first frame, instead of every program being linked
    // synchronously inside the first render() call.
    let shadersReady = false;
    let cancelled = false;

    const startLoop = () => {
      if (!shadersReady || isRunning || reducedMotion || document.hidden || !inViewport)
        return;
      isRunning = true;
      lastFrameTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      isRunning = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      if (reducedMotion) {
        stopLoop();
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          inViewport = entries[0]?.isIntersecting ?? true;
          if (inViewport) startLoop();
          else stopLoop();
        },
        { threshold: 0.02 },
      );
      observer.observe(canvas);
    }

    const unsubscribeNotice = board.subscribe((nextState) => {
      noticeStateCbRef.current?.(nextState);
    });
    const unsubscribeCalendar = sideBoards.subscribeCalendar((nextState) => {
      calendarStateCbRef.current?.(nextState);
    });

    if (noticeControlsRef) {
      noticeControlsRef.current = {
        prev: () => {
          board.prev();
          if (reducedMotion || !isRunning) {
            board.update(0, reducedMotion);
            renderer.render(scene, cameraCtrl.instance);
          }
        },
        next: () => {
          board.next();
          if (reducedMotion || !isRunning) {
            board.update(0, reducedMotion);
            renderer.render(scene, cameraCtrl.instance);
          }
        },
        togglePause: () => {
          board.togglePause();
          if (reducedMotion || !isRunning) {
            board.update(0, reducedMotion);
            renderer.render(scene, cameraCtrl.instance);
          }
        },
      };
    }

    if (calendarControlsRef) {
      calendarControlsRef.current = {
        setView: (view) => {
          sideBoards.setCalendarView(view);
          if (reducedMotion || !isRunning) {
            renderer.render(scene, cameraCtrl.instance);
          }
        },
        prevMonth: () => {
          sideBoards.prevMonth();
          if (reducedMotion || !isRunning) {
            renderer.render(scene, cameraCtrl.instance);
          }
        },
        nextMonth: () => {
          sideBoards.nextMonth();
          if (reducedMotion || !isRunning) {
            renderer.render(scene, cameraCtrl.instance);
          }
        },
      };
    }

    updateScroll();
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    motionQuery?.addEventListener?.('change', onMotionChange);

    const begin = () => {
      if (cancelled) return;
      shadersReady = true;
      if (reducedMotion) renderFrame(0);
      else startLoop();
    };
    try {
      renderer.compile(scene, cameraCtrl.instance);
    } catch {
      // Fall through to renderFrame which compiles on demand.
    }
    begin();

    return () => {
      cancelled = true;
      renderOnceRef.current = null;
      unsubscribeNotice();
      unsubscribeCalendar();
      if (noticeControlsRef) {
        noticeControlsRef.current = null;
      }
      if (calendarControlsRef) {
        calendarControlsRef.current = null;
      }
      stopLoop();
      observer?.disconnect();
      document.body.style.cursor = '';
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motionQuery?.removeEventListener?.('change', onMotionChange);
      env.dispose();
      classroomWindow.dispose();
      wallLogo.dispose();
      sideBoards.dispose();
      plants.dispose();
      courseBooks.dispose();
      bookshelf.dispose();
      board.dispose();
      furniture.dispose();
      rightOuterRow1.dispose();
      rightRow2Inner.dispose();
      rightRow2Outer.dispose();
      leftFurniture.dispose();
      leftOuterRow1.dispose();
      numericalArch.dispose();
      renderer.dispose();
    };
  }, [heroRef, noticeControlsRef]);

  if (webglFailed) {
    return <WebGLFallback />;
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
});

export default HeroScene;
