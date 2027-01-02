/**
 * AppHeader — the ONE header for every screen (landing, auth, dashboard).
 * Same brand lockup (the original logo), same height, same glass treatment;
 * only the contextual actions change per variant:
 *
 *   landing — centered section nav (pill) + mobile menu
 *   auth    — "Back to home" (closes the dead-end in the flow)
 *   app     — Generate Lesson CTA + user identity + sign out
 */
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import Logo from './ui/Logo';
import Button from './ui/Button';
import CornerMenuButton from './ui/CornerMenuButton';
import CornerNavPanel from './ui/CornerNavPanel';
import { LogoutIcon, PlusIcon } from './IconComponents';

export type AppHeaderVariant = 'landing' | 'auth' | 'app';

interface AppHeaderUser {
  initials: string;
  displayName: string;
}

interface AppHeaderProps {
  variant: AppHeaderVariant;
  /** Brand click: landing scrolls top; auth/app return to the landing view. */
  onBrandClick: () => void;
  /** landing variant: opens the auth / learning platform flow. */
  onGetStarted?: () => void;
  /** app variant: opens the lesson generator. */
  onGenerateLesson?: () => void;
  /** app variant: the signed-in user, rendered as initials + name. */
  user?: AppHeaderUser | null;
  /** app variant: opens the student's profile page. */
  onOpenProfile?: () => void;
  /** app variant: signs out. */
  onSignOut?: () => void;
}

export default function AppHeader({
  variant,
  onBrandClick,
  onGetStarted,
  onGenerateLesson,
  user,
  onOpenProfile,
  onSignOut,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement | null>(null);
  const menuPanelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (variant !== 'landing' || !menuOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        menuPanelRef.current?.contains(target) ||
        menuBtnRef.current?.contains(target)
      ) {
        return;
      }
      setMenuOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [variant, menuOpen]);

  // Landing uses a premium floating navigation header on desktop and CornerMenu on mobile.
  if (variant === 'landing') {
    return (
      <>
        <header className="pointer-events-none fixed top-3 sm:top-4 inset-x-3 sm:inset-x-6 z-40">
          <div className="pointer-events-auto mx-auto max-w-[1160px] flex items-center justify-between gap-4 rounded-2xl bg-[#FFFFFF] border border-[#E8DFD5] px-4 sm:px-6 py-2.5 shadow-[0_14px_36px_-14px_rgba(42,31,23,0.18)]">
            <button
              type="button"
              onClick={onBrandClick}
              className="shrink-0 flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-lg"
              aria-label="Learn With Sasha home"
            >
              <Logo size={34} />
            </button>

            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-5 lg:gap-7 text-[13.5px] font-semibold text-[#3D2E22] whitespace-nowrap"
            >
              <a
                href="#topics"
                className="py-1 hover:text-[#FF7A00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-md"
              >
                Courses
              </a>
              <a
                href="#how"
                className="py-1 hover:text-[#FF7A00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-md"
              >
                How It Works
              </a>
              <a
                href="#about"
                className="py-1 hover:text-[#FF7A00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-md"
              >
                Pricing
              </a>
              <a
                href="#how"
                className="py-1 hover:text-[#FF7A00] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] rounded-md"
              >
                For Parents
              </a>
              {onGetStarted && (
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center justify-center rounded-xl bg-[#FF7A00] hover:bg-[#E86500] px-4 py-2 text-[13px] font-extrabold text-[#FFFFFF] shadow-[0_6px_16px_-6px_rgba(232,101,0,0.45)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
                >
                  Get Started
                </button>
              )}
            </nav>

            <div className="md:hidden">
              <CornerMenuButton
                ref={menuBtnRef}
                open={menuOpen}
                controlsId="lws-corner-nav-panel"
                inline
                onClick={() => setMenuOpen((o) => !o)}
              />
            </div>
          </div>
        </header>

        <AnimatePresence>
          {menuOpen && (
            <CornerNavPanel
              ref={menuPanelRef}
              id="lws-corner-nav-panel"
              onClose={() => {
                setMenuOpen(false);
                menuBtnRef.current?.focus();
              }}
              onScrollTop={onBrandClick}
              onGetStarted={onGetStarted}
            />
          )}
        </AnimatePresence>
      </>
    );
  }

  // Marketing header mirrors the hero's container math exactly: the hero grid
  // is max-w-1200 inside 24px section padding, so a 1248px row with 24px
  // gutters puts the logo on the very same left edge at every viewport width.
  // The dashboard uses its wider grid with matching gutters.
  const containerClass =
    variant === 'app' ? 'max-w-[1320px] px-3 sm:px-6' : 'max-w-[1248px] px-4 sm:px-6';

  return (
    <header className="lws-header">
      <div className={`mx-auto w-full ${containerClass} lws-header-row`}>
        {/* Cell 1 — brand (original logo + wordmark), pinned left. */}
        <button
          type="button"
          className="lws-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 rounded-xl"
          onClick={onBrandClick}
          aria-label="Learn With Sasha — home"
        >
          <Logo size={36} />
        </button>

        {/* Cell 2 — centre spacer so auth/app actions stay pinned right. */}
        <div className="lws-header-navcell" />

        {/* Cell 3 — contextual actions, pinned right. */}
        <div className="lws-header-actions">
          {variant === 'auth' && (
            <Button
              variant="secondary"
              size="sm"
              className="lws-btn-back"
              onClick={onBrandClick}
            >
              ← Back to Home
            </Button>
          )}

          {variant === 'app' && user && (
            <>
              {/* The wrapper owns the responsive visibility: Tailwind's
                  `hidden` utility is outranked by .lws-btn's own display
                  rule, so hiding the button itself would not work. */}
              <span className="hidden md:inline-flex">
                <Button variant="primary" size="sm" onClick={onGenerateLesson}>
                  <PlusIcon width={15} height={15} />
                  Generate Lesson
                </Button>
              </span>
              <span
                className="hidden md:block h-5 w-px bg-[color:var(--lws-line-strong)]"
                aria-hidden
              />
              {/* Identity opens the profile page — the avatar/name is a
                  button, with a "Profile" label on narrow screens. */}
              <button
                type="button"
                onClick={onOpenProfile}
                className="flex items-center gap-2 rounded-xl px-1.5 py-1 hover:bg-[color:var(--lws-surface-muted)] transition-colors"
                aria-label="Open my profile"
                title="My profile"
              >
                <span
                  className="w-9 h-9 rounded-full bg-primary-soft text-primary border border-primary-softline font-bold flex items-center justify-center text-[13px]"
                  aria-hidden
                >
                  {user.initials}
                </span>
                <span className="hidden lg:inline text-sm font-semibold leading-none text-[color:var(--lws-ink-700)]">
                  {user.displayName}
                </span>
                <span className="hidden xl:inline text-[11px] font-bold uppercase tracking-wide text-[color:var(--lws-muted)]">
                  Profile
                </span>
              </button>
              <Button variant="ghost" size="sm" onClick={onSignOut} aria-label="Sign out">
                <LogoutIcon width={15} height={15} />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
