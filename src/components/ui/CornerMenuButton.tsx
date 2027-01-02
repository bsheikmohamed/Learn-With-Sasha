/**
 * CornerMenuButton (Level 2 — Premium Corner Menu Control)
 *
 * Minimal, accessible top-left MENU trigger for the Hero Section.
 * Warm-white surface, restrained #FF7A00 accent, hover/focus/pressed states,
 * and >= 40px touch target without heavy containers or distracting motion.
 */
import { forwardRef } from 'react';
import { MenuIcon, XIcon } from '../IconComponents';

export interface CornerMenuButtonProps {
  open: boolean;
  controlsId: string;
  onClick: () => void;
  className?: string;
  inline?: boolean;
}

const CornerMenuButton = forwardRef<HTMLButtonElement, CornerMenuButtonProps>(
  function CornerMenuButton(
    { open, controlsId, onClick, className = '', inline = false },
    ref,
  ) {
    const posClass = inline ? 'relative' : 'fixed top-3.5 left-4 sm:top-5 sm:left-6 z-50';
    return (
      <button
        ref={ref}
        type="button"
        aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={open}
        aria-controls={controlsId}
        onClick={onClick}
        className={`${posClass} inline-flex min-h-[44px] sm:min-h-[40px] items-center gap-2 rounded-full border border-[#FFB15E]/70 bg-[#FFF8F0]/95 px-4 sm:px-3.5 py-2 text-[11px] font-extrabold tracking-[0.14em] text-[#2A1F17] shadow-[0_2px_10px_-4px_rgba(42,31,23,0.14)] backdrop-blur-sm cursor-pointer select-none transition-[background-color,border-color,transform,box-shadow] duration-150 hover:bg-[#FFFFFF] hover:border-[#FF7A00] active:translate-y-px active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7A00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFF8F0] ${className}`}
      >
        <span className="text-[#FF7A00]" aria-hidden="true">
          {open ? <XIcon width={15} height={15} /> : <MenuIcon width={15} height={15} />}
        </span>
        <span>MENU</span>
      </button>
    );
  },
);

export default CornerMenuButton;
