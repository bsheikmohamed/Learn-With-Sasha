/**
 * Landing / hero screen — 3D Numerical Pixel-Dust Classroom Hero.
 *
 * Strict orange & white palette (#FF7A00, #FF9D42, #FFFFFF, #FFF8F0, #EAEAEA).
 * Preserves all existing routes, anchor IDs (#top, #how, #topics, #about),
 * props (onGetStarted), and authenticated voice greeting.
 */
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { useVoice } from '../context/VoiceContext';
import { useAuth } from '../context/AuthContext';
import { useSashaAnchor } from '../hooks/useSashaAnchor';
import type { CalendarBoardControlsHandle } from './hero/HeroScene';

// three.js classroom is loaded as its own chunk, in parallel with the hero copy.
const HeroScene = lazy(() => import('./hero/HeroScene'));
import type { CalendarBoardState } from './hero/ClassroomSideBoards';
import { NOTICE_CONCEPTS } from './hero/mathConcepts';
import { COURSE_CATALOG, type CourseBookSpec } from './hero/courseCatalog';
import HeroSpeechBubble from './HeroSpeechBubble';
import SiteFooter from './SiteFooter';
import {
  ArchitecturalCornerBrackets,
  CLASSROOM_TYPOGRAPHY,
  ClassroomBlueprintBackdrop,
  MathematicalDivider,
} from './hero/ClassroomDesignSystem';
import {
  ArrowRightIcon,
  BookOpenIcon,
  CalculatorIcon,
  CheckIcon,
  GraduationCapIcon,
  SpeakerIcon,
} from './IconComponents';

interface LandingPageProps {
  onGetStarted: () => void;
}

const BENEFITS = [
  'Explore concepts your way',
  'Solve problems step-by-step',
  "Learn with Sasha's voice",
];

const HOW_CARDS = [
  {
    icon: BookOpenIcon,
    step: '01',
    formula: 'f(x) → intuition',
    title: 'Explore',
    body: 'Choose a math topic that matters to you — from arithmetic to calculus.',
    diagram: 'curve' as const,
  },
  {
    icon: CalculatorIcon,
    step: '02',
    formula: 'Δy / Δx → proof',
    title: 'Solve',
    body: 'Work through problems step by step with Sasha guiding every move.',
    diagram: 'slope' as const,
  },
  {
    icon: SpeakerIcon,
    step: '03',
    formula: '∑ clarity → mastery',
    title: 'Listen',
    body: 'Hear Sasha explain the solution out loud, in her own voice.',
    diagram: 'wave' as const,
  },
];

const TOPICS = [
  { name: 'Arithmetic', symbol: '+ − × ÷' },
  { name: 'Algebra', symbol: 'ax² + b' },
  { name: 'Geometry', symbol: '△ ∠ π' },
  { name: 'Trigonometry', symbol: 'sin θ' },
  { name: 'Calculus', symbol: '∫ f(x)dx' },
  { name: 'Statistics', symbol: 'μ , σ²' },
  { name: 'Fractions', symbol: 'a / b' },
  { name: 'Word Problems', symbol: 'x = ?' },
] as const;

function HowCardDiagram({ kind }: { kind: 'curve' | 'slope' | 'wave' }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 44"
      className="h-8 w-20 sm:h-9 sm:w-24 shrink-0 text-[#FF7A00] opacity-70"
    >
      <line x1="6" y1="36" x2="114" y2="36" stroke="#D9D9D9" strokeWidth="1" />
      <line x1="14" y1="6" x2="14" y2="40" stroke="#D9D9D9" strokeWidth="1" />
      {kind === 'curve' && (
        <>
          <path
            d="M 14 34 Q 46 32 64 20 T 110 8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="64" cy="20" r="2.5" fill="currentColor" />
        </>
      )}
      {kind === 'slope' && (
        <>
          <line
            x1="22"
            y1="34"
            x2="102"
            y2="10"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <polyline
            points="44,27 84,27 84,15"
            fill="none"
            stroke="#FFB15E"
            strokeWidth="1.4"
            strokeDasharray="3 2"
          />
          <circle cx="84" cy="15" r="2.3" fill="currentColor" />
        </>
      )}
      {kind === 'wave' && (
        <path
          d="M 14 22 Q 26 8 38 22 T 62 22 T 86 22 T 110 22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
        />
      )}
    </svg>
  );
}

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const { setMood, speak, muted } = useVoice();
  const { user, loading: authLoading } = useAuth();
  const anchorRef = useRef<HTMLDivElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const mainWrapRef = useRef<HTMLDivElement | null>(null);
  const topicsRef = useRef<HTMLElement | null>(null);
  const aboutRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroCanvasOpacity = useTransform(scrollYProgress, [0.68, 0.98], [1, 0.15]);
  const heroHudOpacity = useTransform(scrollYProgress, [0.55, 0.92], [1, 0]);
  const heroHudY = useTransform(scrollYProgress, [0.55, 0.95], [0, -24]);
  const sectionOpacity = useTransform(scrollYProgress, [0.35, 0.78], [0.25, 1]);
  const sectionY = useTransform(scrollYProgress, [0.35, 0.78], [24, 0]);

  const { scrollYProgress: mainScroll } = useScroll({
    target: mainWrapRef,
    offset: ['start end', 'end end'],
  });
  const { scrollYProgress: topicsScroll } = useScroll({
    target: topicsRef,
    offset: ['start end', 'start 0.65'],
  });
  const topicsOpacity = useTransform(topicsScroll, [0, 1], [0.2, 1]);
  const topicsY = useTransform(topicsScroll, [0, 1], [22, 0]);

  const { scrollYProgress: aboutScroll } = useScroll({
    target: aboutRef,
    offset: ['start end', 'start 0.72'],
  });
  const aboutOpacity = useTransform(aboutScroll, [0, 1], [0.2, 1]);
  const aboutY = useTransform(aboutScroll, [0, 1], [20, 0]);

  // Place the existing GLB Sasha model (SashaStage) in the center focal zone
  // right in front of the EducationalBoard.
  useSashaAnchor(anchorRef, 'landing', { fillY: 0.92, fillX: 0.8, max: 1.55 });

  const calendarControlsRef = useRef<CalendarBoardControlsHandle | null>(null);
  const [calendarState, setCalendarState] = useState<CalendarBoardState>({
    view: 'calendar',
    year: 2026,
    month: 11,
    hoveredControl: null,
  });
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [hoveredCourse, setHoveredCourse] = useState<CourseBookSpec | null>(null);
  const [focusedCourseId, setFocusedCourseId] = useState<string | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<CourseBookSpec | null>(null);
  const [navigatingCourseId, setNavigatingCourseId] = useState<string | null>(null);
  const [shelfOpen, setShelfOpen] = useState(false);
  const [conceptsOpen, setConceptsOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCourse(null);
        setNavigatingCourseId(null);
        setFocusedCourseId(null);
        setShelfOpen(false);
        setCalendarOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setMood('wave');
    const t = setTimeout(() => {
      if (!muted && !authLoading && user) {
        speak("Hi! I'm Sasha. Let's learn together.");
      }
    }, 900);
    const t2 = setTimeout(() => setMood('idle'), 4100);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [setMood, speak, muted, user, authLoading]);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="lws-landing-classroom relative min-h-screen bg-[#FFF8F0] text-[#3D2E22] overflow-x-clip"
        id="top"
      >
        {/* ---- Hero: 3D Numerical Pixel-Dust Classroom + Non-overlapping HUD ---- */}
        <div
          ref={heroRef as React.RefObject<HTMLDivElement>}
          className={
            prefersReducedMotion
              ? 'relative h-[100svh]'
              : 'relative h-[128svh] sm:h-[142svh]'
          }
        >
          <section className="sticky top-0 h-[100svh] flex flex-col justify-between pt-3.5 sm:pt-5 pb-4 sm:pb-6 px-4 sm:px-6 overflow-hidden">
            {/* Full-bleed procedural 3D classroom canvas with smooth exit blend */}
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: heroCanvasOpacity }}
              className="absolute inset-0 pointer-events-none"
            >
              <Suspense fallback={null}>
                <HeroScene
                  heroRef={heroRef}
                  calendarControlsRef={calendarControlsRef}
                  onCalendarStateChange={setCalendarState}
                  onCalendarOpen={() => {
                    setCalendarOpen(true);
                    setShelfOpen(false);
                    setConceptsOpen(false);
                  }}
                  onCourseHover={setHoveredCourse}
                  onCourseSelect={(course) => {
                    setSelectedCourse(course);
                    setNavigatingCourseId(null);
                    setShelfOpen(false);
                  }}
                  focusedCourseId={focusedCourseId}
                  selectedCourseId={selectedCourse?.id ?? null}
                  navigatingCourseId={navigatingCourseId}
                />
              </Suspense>
            </motion.div>

            {/* Seamless bottom horizon feather into lower #FFF8F0 sections */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-16 bg-gradient-to-t from-[#FFF8F0] to-transparent"
            />

            {/* Top HUD bar — offset cleanly below floating header across all viewports */}
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { opacity: heroHudOpacity, y: heroHudY }
              }
              className="relative z-10 mx-auto w-full max-w-[1200px] pt-[80px] sm:pt-[76px] pointer-events-none flex items-center justify-end"
            >
              <div className="flex items-center gap-2 pointer-events-auto">
                <button
                  type="button"
                  onClick={() => {
                    setConceptsOpen((v) => !v);
                    setShelfOpen(false);
                  }}
                  aria-expanded={conceptsOpen}
                  aria-controls="classroom-math-concepts"
                  className="inline-flex [@media(min-width:640px)_and_(min-aspect-ratio:19/20)]:hidden min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFFFFF]/95 border border-[#FFB15E]/65 px-3 py-1.5 text-[11px] font-bold text-[#2A1F17] shadow-[0_4px_14px_-6px_rgba(255,122,0,0.22)] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] transition-colors"
                >
                  <span>Math Concepts</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCalendarOpen((v) => !v);
                    setShelfOpen(false);
                    setConceptsOpen(false);
                  }}
                  aria-expanded={calendarOpen}
                  aria-controls="classroom-calendar-dialog"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFFFFF] border border-[#FFB15E]/65 px-3 py-1.5 text-[11px] font-bold text-[#2A1F17] shadow-[0_4px_14px_-6px_rgba(255,122,0,0.22)] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] transition-colors"
                >
                  <span>Schedule</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShelfOpen((v) => !v);
                    setConceptsOpen(false);
                    setCalendarOpen(false);
                  }}
                  aria-expanded={shelfOpen}
                  aria-controls="classroom-course-shelf"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#FFFFFF]/95 border border-[#FFB15E]/65 px-3 py-1.5 text-[11px] font-bold text-[#E86500] shadow-[0_4px_14px_-6px_rgba(255,122,0,0.22)] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] transition-colors"
                >
                  <BookOpenIcon width={13} height={13} aria-hidden="true" />
                  <span>Courses ({COURSE_CATALOG.length})</span>
                </button>
              </div>
            </motion.div>

            {/* Accessible 3D Bookshelf Course Hover Pill */}
            {hoveredCourse && !selectedCourse && !shelfOpen && (
              <div
                aria-live="polite"
                className="pointer-events-none absolute right-6 top-32 z-20 hidden sm:flex items-center gap-2 rounded-full bg-[#FFFFFF]/95 border border-[#FFB15E] px-3.5 py-1.5 text-xs font-bold text-[#2A1F17] shadow-[0_8px_22px_-8px_rgba(255,122,0,0.28)]"
              >
                <span className="h-2 w-2 rounded-full bg-[#FF7A00]" aria-hidden="true" />
                <span>{hoveredCourse.title}</span>
                <span className="text-[#E86500] font-semibold">
                  · {hoveredCourse.category}
                </span>
              </div>
            )}

            {/* Central 3D focal space — SashaStage grounds the original GLB Sasha near the classroom floor */}
            <motion.div
              style={prefersReducedMotion ? undefined : { opacity: heroHudOpacity }}
              className="relative z-10 flex-1 min-h-[150px] flex flex-col items-center justify-end pb-4 md:pb-2 lg:pb-2 pointer-events-none"
            >
              <HeroSpeechBubble />
              <div
                ref={anchorRef}
                className="w-[136px] sm:w-[190px] lg:w-[225px] h-[142px] sm:h-[205px] lg:h-[235px]"
                aria-hidden="true"
              />
            </motion.div>

            {/* Bottom HUD: Left-side Hero Information Panel (overlay on md+) + bottom-center Scroll cue */}
            <motion.div
              style={
                prefersReducedMotion
                  ? undefined
                  : { opacity: heroHudOpacity, y: heroHudY }
              }
              className="relative z-20 mx-auto w-full max-w-[1200px] pointer-events-none flex flex-col gap-2"
            >
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.15, ease: EASE_OUT_EXPO }}
                className="relative isolate w-full md:max-w-[540px] md:mx-auto lg:mx-0 lg:absolute lg:left-0 lg:bottom-8 lg:max-w-[440px] flex flex-col gap-3.5 sm:gap-4 text-[#2A1F17] [text-shadow:0_0_14px_rgba(255,248,240,0.95),0_1px_2px_rgba(255,248,240,0.9)]"
              >
                {/* Soft feathered white haze behind the text: no edges, fades to fully transparent */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-x-8 -inset-y-10 -z-10 blur-xl bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.62)_0%,rgba(255,252,247,0.42)_42%,rgba(255,252,247,0)_72%)]"
                />

                {/* Eyebrow: plain type with a short orange rule */}
                <div className="flex items-center gap-2.5 text-[11px] font-extrabold uppercase leading-none tracking-[0.16em] text-[#C95400]">
                  <span aria-hidden="true" className="h-[3px] w-9 bg-[#FF7A00]" />
                  <span aria-hidden="true" className="text-[#FF7A00]">
                    ★
                  </span>
                  <span>PERSONALIZED AI MATH TUTOR</span>
                </div>

                {/* Headline + description */}
                <div className="space-y-2.5">
                  <h1 className="text-balance text-[1.55rem] sm:text-[1.95rem] lg:text-[2.2rem] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#2A1F17]">
                    Personalized math learning that feels like having{' '}
                    <span className="text-[#E86500]">a tutor beside you.</span>
                  </h1>
                  <p className="max-w-[34ch] text-[13px] sm:text-[14px] lg:text-[15px] font-medium leading-[1.5] text-[#3D2E22]">
                    Patient, clear, and available whenever you need help.
                  </p>
                </div>

                {/* Numbered features, separated by hairlines only */}
                <ul className="border-t border-[#2A1F17]/25">
                  {BENEFITS.map((label, i) => (
                    <li
                      key={label}
                      className="grid grid-cols-[1.9rem_1fr_auto] items-center gap-2 border-b border-[#2A1F17]/25 py-2 text-[13px] sm:text-[13.5px] lg:text-[14px] font-bold text-[#2A1F17]"
                    >
                      <span
                        aria-hidden="true"
                        className="font-mono text-[11px] font-bold leading-none text-[#C95400]"
                      >
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="leading-tight">{label}.</span>
                      <span
                        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#FF7A00] text-[#FFFFFF]"
                        aria-hidden="true"
                      >
                        <CheckIcon width={9} height={9} />
                      </span>
                    </li>
                  ))}
                </ul>

                {/* Actions */}
                <div className="pointer-events-auto grid grid-cols-2 sm:grid-cols-[1.25fr_1fr] gap-2.5 [text-shadow:none]">
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="group inline-flex h-11 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF7A00] px-5 text-[13px] font-extrabold tracking-[0.02em] text-[#FFFFFF] shadow-[0_10px_22px_-10px_rgba(201,84,0,0.7)] transition-[transform,background-color] duration-200 hover:-translate-y-0.5 hover:bg-[#E86500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2A1F17] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F0]"
                  >
                    <span>Get Started</span>
                    <ArrowRightIcon
                      width={14}
                      height={14}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>

                  <a
                    href="#how"
                    className="inline-flex h-11 items-center justify-center whitespace-nowrap rounded-full border-2 border-[#2A1F17] px-5 text-[13px] font-bold text-[#2A1F17] transition-[transform,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-[#2A1F17] hover:text-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F0]"
                  >
                    How It Works
                  </a>
                </div>
              </motion.div>

              {/* Scroll indicator */}
              <div className="flex justify-center">
                <a
                  href="#how"
                  aria-label="Scroll to explore"
                  className="pointer-events-auto group inline-flex items-center gap-2 rounded-full bg-[#FFF8F0]/95 border border-[#E8DFD5] px-4 py-1.5 text-[11px] font-bold tracking-[0.06em] text-[#4A382B] shadow-[0_4px_14px_-6px_rgba(42,31,23,0.18)] transition-colors duration-200 hover:border-[#FFB15E] hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
                >
                  <span>Scroll to explore</span>
                  <motion.span
                    aria-hidden="true"
                    animate={prefersReducedMotion ? undefined : { y: [0, 4, 0] }}
                    transition={
                      prefersReducedMotion
                        ? undefined
                        : { duration: 1.8, repeat: Infinity, ease: 'easeInOut' }
                    }
                    className="text-[#FF7A00] font-extrabold"
                  >
                    ↓
                  </motion.span>
                </a>
              </div>
            </motion.div>
          </section>
        </div>

        {/* Accessible Mobile/Portrait Math Concepts Drawer */}
        {conceptsOpen && (
          <section
            id="classroom-math-concepts"
            aria-label="Classroom mathematical concepts"
            className="pointer-events-auto fixed right-4 sm:right-6 top-16 sm:top-20 z-50 w-[min(340px,calc(100vw-2rem))] rounded-2xl border border-[#FFB15E] bg-[#FFFFFF] p-4 shadow-[0_18px_40px_-14px_rgba(42,31,23,0.24)]"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#EAEAEA]">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#FF7A00]">
                Board Math Concepts
              </span>
              <button
                type="button"
                onClick={() => setConceptsOpen(false)}
                aria-label="Close math concepts"
                className="rounded-full px-2 py-0.5 text-xs font-bold text-[#5C4738] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
              >
                ✕
              </button>
            </div>
            <ul className="mt-2.5 max-h-[280px] overflow-y-auto space-y-2 pr-1">
              {NOTICE_CONCEPTS.map((c) => (
                <li
                  key={c.id}
                  className="rounded-xl border border-[#EFE6DC] bg-[#FFF8F0] p-2.5"
                >
                  <div className="text-[11px] font-extrabold text-[#E86500]">
                    {c.title}
                  </div>
                  <div className="mt-1 font-mono text-xs font-bold text-[#2A1F17]">
                    {c.formula} ·{' '}
                    <span className="text-[#FF7A00]">{c.secondaryFormula}</span>
                  </div>
                  <p className="mt-1 text-[11px] leading-snug text-[#4A382B]">
                    {c.annotation}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Accessible 3D Bookshelf Course Drawer & Selection Dialog (outside sticky hero so z-50 sits above SashaStage) */}
        {shelfOpen && (
          <nav
            id="classroom-course-shelf"
            aria-label="Classroom bookshelf courses"
            className="pointer-events-auto fixed right-4 sm:right-6 top-16 sm:top-20 z-50 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-[#FFB15E] bg-[#FFFFFF] p-4 shadow-[0_18px_40px_-14px_rgba(42,31,23,0.24)]"
          >
            <div className="flex items-center justify-between pb-2.5 border-b border-[#EAEAEA]">
              <span className="text-xs font-extrabold uppercase tracking-[0.12em] text-[#FF7A00]">
                Classroom Bookshelf
              </span>
              <button
                type="button"
                onClick={() => setShelfOpen(false)}
                aria-label="Close course bookshelf"
                className="rounded-full px-2 py-0.5 text-xs font-bold text-[#5C4738] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
              >
                ✕
              </button>
            </div>
            <ul className="mt-2.5 max-h-[260px] overflow-y-auto space-y-1.5 pr-1">
              {COURSE_CATALOG.map((course) => (
                <li key={course.id}>
                  <button
                    type="button"
                    onFocus={() => setFocusedCourseId(course.id)}
                    onBlur={() =>
                      setFocusedCourseId((prev) => (prev === course.id ? null : prev))
                    }
                    onMouseEnter={() => setFocusedCourseId(course.id)}
                    onMouseLeave={() =>
                      setFocusedCourseId((prev) => (prev === course.id ? null : prev))
                    }
                    onClick={() => {
                      setSelectedCourse(course);
                      setNavigatingCourseId(null);
                      setFocusedCourseId(null);
                      setShelfOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-2 rounded-xl border border-transparent px-2.5 py-2 text-left text-xs transition-colors hover:border-[#FFB15E]/60 hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
                  >
                    <span className="font-bold text-[#2A1F17]">{course.title}</span>
                    <span className="shrink-0 text-[11px] font-semibold text-[#E86500]">
                      {course.category}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {selectedCourse && (
          <div
            role="dialog"
            aria-label={`Selected course: ${selectedCourse.title}`}
            className="pointer-events-auto fixed right-6 top-36 sm:top-28 z-50 w-[min(340px,calc(100vw-3rem))] rounded-2xl border border-[#FF7A00]/70 bg-[#FFFFFF] p-4 shadow-[0_18px_40px_-14px_rgba(255,122,0,0.28)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block rounded-full bg-[#FFF8F0] border border-[#FFB15E] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-[#E86500]">
                  {selectedCourse.category}
                </span>
                <h2 className="mt-2 text-base font-extrabold text-[#2A1F17]">
                  {selectedCourse.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedCourse(null);
                  setNavigatingCourseId(null);
                }}
                aria-label="Close course preview"
                className="rounded-full px-2 py-0.5 text-xs font-bold text-[#5C4738] hover:bg-[#FFF8F0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
              >
                ✕
              </button>
            </div>

            {selectedCourse.available && selectedCourse.href ? (
              <div className="mt-3 flex flex-col gap-2.5">
                <p className="text-[11px] text-[#5C4738] break-all">
                  {selectedCourse.href}
                </p>
                <a
                  href={selectedCourse.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setNavigatingCourseId(selectedCourse.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#E86500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 transition-colors"
                >
                  <span>Open Course</span>
                  <ArrowRightIcon width={14} height={14} />
                </a>
              </div>
            ) : (
              <p className="mt-3 rounded-lg border border-[#D9D9D9] bg-[#FFF8F0] px-3 py-2 text-xs font-semibold text-[#5C4738]">
                Course route is currently unavailable.
              </p>
            )}
          </div>
        )}

        {/* Accessible Expanded Classroom Calendar & Timetable Modal */}
        {calendarOpen && (
          <div
            id="classroom-calendar-dialog"
            role="dialog"
            aria-modal="false"
            aria-label="Classroom Calendar and Timetable"
            className="fixed right-4 sm:right-6 top-[124px] z-40 w-[340px] sm:w-[400px] max-w-[calc(100vw-2rem)] rounded-2xl bg-[#FFFFFF] border border-[#FFB15E] p-4 shadow-[0_24px_54px_-18px_rgba(42,31,23,0.28)]"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE8DF]">
              <div className="flex items-center gap-1.5 rounded-xl bg-[#FFF8F0] p-1 border border-[#FFB15E]/60">
                <button
                  type="button"
                  onClick={() => calendarControlsRef.current?.setView('calendar')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    calendarState.view === 'calendar'
                      ? 'bg-[#FF7A00] text-[#FFFFFF]'
                      : 'text-[#3D2E22] hover:text-[#FF7A00]'
                  }`}
                >
                  Calendar
                </button>
                <button
                  type="button"
                  onClick={() => calendarControlsRef.current?.setView('timetable')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${
                    calendarState.view === 'timetable'
                      ? 'bg-[#FF7A00] text-[#FFFFFF]'
                      : 'text-[#3D2E22] hover:text-[#FF7A00]'
                  }`}
                >
                  Timetable
                </button>
              </div>
              <button
                type="button"
                onClick={() => setCalendarOpen(false)}
                aria-label="Close classroom calendar"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D9D9D9] text-xs font-bold text-[#5C4738] hover:border-[#FF7A00] hover:text-[#FF7A00]"
              >
                ✕
              </button>
            </div>

            {calendarState.view === 'calendar' ? (
              <div className="mt-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-extrabold text-[#2A1F17]">
                    {new Date(calendarState.year, calendarState.month, 1).toLocaleString(
                      'en-US',
                      { month: 'long', year: 'numeric' },
                    )}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => calendarControlsRef.current?.prevMonth()}
                      aria-label="Previous month"
                      className="h-7 w-7 rounded-lg border border-[#D9D9D9] text-sm font-bold text-[#2A1F17] hover:border-[#FF7A00] hover:text-[#FF7A00]"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => calendarControlsRef.current?.nextMonth()}
                      aria-label="Next month"
                      className="h-7 w-7 rounded-lg border border-[#D9D9D9] text-sm font-bold text-[#2A1F17] hover:border-[#FF7A00] hover:text-[#FF7A00]"
                    >
                      ›
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#5C4738] mb-1">
                  {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold">
                  {Array.from({ length: 42 }, (_, idx) => {
                    const firstDay = new Date(
                      calendarState.year,
                      calendarState.month,
                      1,
                    ).getDay();
                    const daysInMonth = new Date(
                      calendarState.year,
                      calendarState.month + 1,
                      0,
                    ).getDate();
                    const day = idx - firstDay + 1;
                    const inMonth = day >= 1 && day <= daysInMonth;
                    const isHighlight =
                      inMonth &&
                      calendarState.year === 2026 &&
                      calendarState.month === 11 &&
                      day === 30;
                    return (
                      <span
                        key={idx}
                        className={`py-1.5 rounded-md border ${
                          isHighlight
                            ? 'bg-[#FF7A00] border-[#E86500] text-[#FFFFFF]'
                            : inMonth
                              ? 'bg-[#FFFFFF] border-[#E2E8F0] text-[#1C1917]'
                              : 'bg-[#F8FAFC] border-transparent text-transparent'
                        }`}
                      >
                        {inMonth ? day : '.'}
                      </span>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border border-[#E2E8F0] bg-[#FFF8F0]/60 p-4 text-center">
                <div className="grid grid-cols-5 gap-1 text-[10px] font-bold text-[#5C4738] pb-2 border-b border-[#E2E8F0] mb-3">
                  {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <p className="text-sm font-extrabold text-[#2A1F17]">
                  No scheduled sessions yet
                </p>
                <p className="mt-1 text-xs text-[#5C4738]">
                  Your upcoming lessons and study blocks will appear here.
                </p>
              </div>
            )}
          </div>
        )}

        {/* ---- Lower Editorial Sections (Continuous Scroll-Driven Environment) ---- */}
        <div ref={mainWrapRef} className="relative bg-[#FFF8F0]">
          <ClassroomBlueprintBackdrop
            scrollProgress={mainScroll}
            reducedMotion={prefersReducedMotion}
          />
          <motion.main
            style={
              prefersReducedMotion ? undefined : { opacity: sectionOpacity, y: sectionY }
            }
            className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-12 sm:py-20 space-y-14 sm:space-y-20"
          >
            {/* How It Works */}
            <section id="how" className="scroll-mt-24">
              <MathematicalDivider
                index="01"
                coordinate="f(x)"
                progress={scrollYProgress}
                reducedMotion={prefersReducedMotion}
              />
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                <div>
                  <p className={`${CLASSROOM_TYPOGRAPHY.eyebrow} mb-2`}>
                    01 / How It Works
                  </p>
                  <h2 className={CLASSROOM_TYPOGRAPHY.sectionHeading}>
                    How Sasha helps you learn
                  </h2>
                </div>
                <p className={`max-w-[380px] ${CLASSROOM_TYPOGRAPHY.body}`}>
                  Three steps, repeated every session — until the idea finally clicks.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {HOW_CARDS.map(
                  ({ icon: Icon, step, formula, title, body, diagram }, i) => (
                    <motion.article
                      key={title}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.48,
                        delay: i * 0.05,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="group relative h-full rounded-2xl bg-gradient-to-b from-[#FFFFFF] to-[#FFFDF9] border border-[#D9D9D9] ring-1 ring-inset ring-[#FFF8F0] p-6 sm:p-7 shadow-[0_12px_28px_-20px_rgba(232,101,0,0.28)] flex flex-col justify-between transition-[border-color,box-shadow] duration-200 hover:border-[#FF7A00] hover:shadow-[0_16px_32px_-18px_rgba(255,122,0,0.32)]"
                    >
                      <ArchitecturalCornerBrackets
                        size={8}
                        colorClass="border-[#FFB15E]/70 group-hover:border-[#FF7A00]"
                      />
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-6">
                          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#FFB15E]/70 bg-[#FFF8F0] text-[#FF7A00] transition-colors duration-200 group-hover:bg-[#FF7A00] group-hover:text-[#FFFFFF] group-hover:border-[#FF7A00]">
                            <Icon width={20} height={20} />
                          </span>
                          <HowCardDiagram kind={diagram} />
                          <span className="font-mono text-xs font-bold tracking-[0.14em] text-[#E86500]">
                            {step}
                          </span>
                        </div>
                        <h3 className={`${CLASSROOM_TYPOGRAPHY.cardHeading} mb-2`}>
                          {title}
                        </h3>
                        <p className={CLASSROOM_TYPOGRAPHY.cardBody}>{body}</p>
                      </div>
                      <div className="mt-7 pt-4 border-t border-[#D9D9D9]/80 font-mono text-[11px] font-semibold tracking-[0.08em] text-[#FF7A00]">
                        {formula}
                      </div>
                    </motion.article>
                  ),
                )}
              </div>
            </section>

            {/* Topics */}
            <motion.section
              ref={topicsRef}
              id="topics"
              className="scroll-mt-24"
              style={
                prefersReducedMotion ? undefined : { opacity: topicsOpacity, y: topicsY }
              }
            >
              <MathematicalDivider
                index="02"
                coordinate="x ∈ ℝ"
                progress={topicsScroll}
                reducedMotion={prefersReducedMotion}
              />
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                <div className="lg:col-span-5">
                  <p className={`${CLASSROOM_TYPOGRAPHY.eyebrow} mb-2`}>
                    02 / Curriculum
                  </p>
                  <h2 className={CLASSROOM_TYPOGRAPHY.sectionHeading}>
                    Topics Sasha covers
                  </h2>
                  <p className={`mt-3 ${CLASSROOM_TYPOGRAPHY.body} max-w-[400px]`}>
                    Pick one and she&apos;ll tailor every example, derivation, and quiz to
                    it.
                  </p>
                </div>

                <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  {TOPICS.map(({ name, symbol }, i) => (
                    <motion.button
                      key={name}
                      type="button"
                      onClick={onGetStarted}
                      initial={{ opacity: 0, y: 12 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={{
                        duration: 0.36,
                        delay: i * 0.03,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="group relative min-w-0 h-full flex flex-col justify-between overflow-hidden rounded-xl bg-gradient-to-b from-[#FFFFFF] to-[#FFFDF9] border border-[#D9D9D9] ring-1 ring-inset ring-[#FFF8F0] px-3 sm:px-4 py-3 sm:py-4 text-left text-[13px] sm:text-sm font-bold text-[#3D2E22] break-words shadow-[0_8px_20px_-16px_rgba(232,101,0,0.22)] transition-[border-color,color,box-shadow] duration-200 hover:border-[#FF7A00] hover:text-[#FF7A00] hover:shadow-[0_12px_24px_-14px_rgba(255,122,0,0.3)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F0]"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-[2px] bg-[#FF7A00] opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                      />
                      <span className="flex w-full items-center justify-between gap-2 font-mono text-[10px] font-bold tracking-[0.1em] text-[#FFB15E] group-hover:text-[#FF7A00] mb-1.5">
                        <span>0{i + 1}</span>
                        <span className="text-[#E86500]/75 group-hover:text-[#FF7A00]">
                          {symbol}
                        </span>
                      </span>
                      {name}
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.section>

            {/* About + Closing CTA */}
            <motion.section
              ref={aboutRef}
              id="about"
              className="scroll-mt-24"
              style={
                prefersReducedMotion ? undefined : { opacity: aboutOpacity, y: aboutY }
              }
            >
              <MathematicalDivider
                index="03"
                coordinate="φ ≈ 1.618"
                progress={aboutScroll}
                reducedMotion={prefersReducedMotion}
              />
              <div className="relative rounded-3xl bg-[#FFFFFF] border border-[#FFB15E]/80 p-6 sm:p-14 shadow-[0_18px_42px_-24px_rgba(255,122,0,0.32)] flex flex-col items-center text-center overflow-hidden">
                <ArchitecturalCornerBrackets size={14} colorClass="border-[#FF7A00]/65" />
                {/* Subtle golden-ratio concentric rings echoing classroom circular diagrams */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 220"
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.16]"
                >
                  <circle
                    cx="200"
                    cy="110"
                    r="58"
                    fill="none"
                    stroke="#FFB15E"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <circle
                    cx="200"
                    cy="110"
                    r="94"
                    fill="none"
                    stroke="#D9D9D9"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx="200"
                    cy="110"
                    r="152"
                    fill="none"
                    stroke="#FFB15E"
                    strokeWidth="1"
                  />
                </svg>
                <span
                  className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#FFB15E]/70 bg-[#FFF8F0] text-[#FF7A00] mb-6"
                  aria-hidden="true"
                >
                  <GraduationCapIcon width={22} height={22} />
                </span>
                <h2 className={`${CLASSROOM_TYPOGRAPHY.sectionHeading} max-w-[600px]`}>
                  A tutor that remembers you
                </h2>
                <p className={`mt-4 max-w-[520px] ${CLASSROOM_TYPOGRAPHY.body}`}>
                  Sasha keeps your progress, your favourite topics, and your pace — so
                  every lesson picks up exactly where the last one left off.
                </p>
                <div className="mt-8 relative z-10">
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className={CLASSROOM_TYPOGRAPHY.primaryBtn}
                  >
                    <span>Start Learning Now</span>
                    <ArrowRightIcon
                      width={16}
                      height={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    />
                  </button>
                </div>
                <p
                  aria-hidden="true"
                  className="mt-8 font-mono text-[10px] tracking-[0.22em] text-[#E86500]/65"
                >
                  1 · 1 · 2 · 3 · 5 · 8 · 13 · 21
                </p>
              </div>
            </motion.section>
          </motion.main>
        </div>

        {/* ---- Footer ------------------------------------------------------ */}
        <SiteFooter onExplorePlatform={onGetStarted} />
      </div>
    </MotionConfig>
  );
}
