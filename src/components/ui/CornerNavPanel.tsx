/**
 * CornerNavPanel (Level 3 — Functional Corner Navigation Panel)
 *
 * Connected to CornerMenuButton and driven by navigationConfig.ts.
 * Features warm-white layered surface, #FF7A00 accents, subtle geometric
 * corner detailing, dedicated close button, active-section highlighting,
 * and keyboard/outside-click dismissal.
 */
import { forwardRef, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRightIcon, XIcon } from '../IconComponents';
import {
  LANDING_ACTION_ITEMS,
  LANDING_SECTION_ITEMS,
  type NavigationItem,
} from '../../lib/navigationConfig';

export interface CornerNavPanelProps {
  id: string;
  onClose: () => void;
  onScrollTop: () => void;
  onGetStarted?: () => void;
}

const SECTION_IDS = ['top', 'how', 'topics', 'about'] as const;

const CornerNavPanel = forwardRef<HTMLElement, CornerNavPanelProps>(
  function CornerNavPanel({ id, onClose, onScrollTop, onGetStarted }, ref) {
    const [activeSection, setActiveSection] = useState<string>('#top');
    const prefersReducedMotion = useReducedMotion();
    const firstItemRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
      const raf = requestAnimationFrame(() => {
        firstItemRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }, []);

    useEffect(() => {
      const updateActiveSection = () => {
        const threshold = window.innerHeight * 0.35;
        let current = '#top';
        for (const secId of SECTION_IDS) {
          const el = document.getElementById(secId);
          if (!el) continue;
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            current = `#${secId}`;
          }
        }
        setActiveSection(current);
      };

      updateActiveSection();
      window.addEventListener('scroll', updateActiveSection, { passive: true });
      return () => window.removeEventListener('scroll', updateActiveSection);
    }, []);

    const handleSectionClick = (item: NavigationItem) => {
      onClose();
      if (item.actionId === 'scroll-top') {
        onScrollTop();
        return;
      }
      const target = document.getElementById(item.destination.replace(/^#/, ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    };

    const getStartedItem = LANDING_ACTION_ITEMS[0];

    return (
      <motion.nav
        ref={ref}
        id={id}
        aria-label="Primary navigation"
        initial={
          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }
        }
        animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.96 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformOrigin: 'top left' }}
        className="fixed top-[4.15rem] left-4 sm:top-[4.25rem] sm:left-6 z-50 w-[min(280px,calc(100vw-2rem))] md:w-[296px] max-h-[calc(100svh-5.25rem)] overflow-y-auto rounded-2xl border border-[#FFB15E] bg-[#FFF8F0] p-3.5 shadow-[0_18px_40px_-14px_rgba(42,31,23,0.22)]"
      >
        {/* Subtle geometric coordinate corner accents */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-2 right-2 h-2.5 w-2.5 border-t-2 border-r-2 border-[#FF7A00]/45"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2 left-2 h-2.5 w-2.5 border-b-2 border-l-2 border-[#FF7A00]/45"
        />

        {/* Header row with dedicated close control */}
        <div className="flex items-center justify-between pb-2.5 border-b border-[#EAE2D8]">
          <div>
            <span className="block text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#FF7A00]">
              Navigation
            </span>
            <span className="block text-[11px] font-semibold text-[#5C4738]">
              Learn With Sasha
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D9D9D9] bg-[#FFFFFF] text-[#5C4738] transition-colors hover:border-[#FF7A00] hover:text-[#FF7A00] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00]"
          >
            <XIcon width={14} height={14} />
          </button>
        </div>

        {/* Section links */}
        <ul className="mt-2.5 space-y-1">
          {LANDING_SECTION_ITEMS.map((item) => {
            const active = item.isActive({ view: 'landing', activeSection });
            const baseClass = `w-full flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] ${
              active
                ? 'border-[#FFB15E] bg-[#FFFFFF] text-[#E86500] shadow-[0_4px_12px_-6px_rgba(255,122,0,0.28)]'
                : 'border-transparent text-[#2A1F17] hover:border-[#FFB15E]/50 hover:bg-[#FFFFFF]/80 hover:text-[#E86500]'
            }`;

            return (
              <li key={item.id}>
                {item.actionId === 'scroll-top' ? (
                  <button
                    ref={firstItemRef}
                    type="button"
                    aria-current={active ? 'location' : undefined}
                    onClick={() => handleSectionClick(item)}
                    className={baseClass}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] font-extrabold text-[#FF7A00]"
                      >
                        {item.order}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#FF7A00]"
                      />
                    )}
                  </button>
                ) : (
                  <a
                    href={item.destination}
                    aria-current={active ? 'location' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      handleSectionClick(item);
                    }}
                    className={baseClass}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="font-mono text-[10px] font-extrabold text-[#FF7A00]"
                      >
                        {item.order}
                      </span>
                      <span>{item.label}</span>
                    </span>
                    {active && (
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[#FF7A00]"
                      />
                    )}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Primary existing app entry action (Get Started -> Auth / App) */}
        {onGetStarted && getStartedItem && (
          <div className="mt-3 pt-2.5 border-t border-[#EAE2D8]">
            <button
              type="button"
              onClick={() => {
                onClose();
                onGetStarted();
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#FF7A00] px-4 py-2 text-xs font-bold text-[#FFFFFF] shadow-[0_6px_16px_-6px_rgba(255,122,0,0.45)] transition-colors hover:bg-[#E86500] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F0]"
            >
              <span>{getStartedItem.label}</span>
              <ArrowRightIcon width={14} height={14} />
            </button>
          </div>
        )}
      </motion.nav>
    );
  },
);

export default CornerNavPanel;
