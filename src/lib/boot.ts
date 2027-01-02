/**
 * Boot lifecycle + loader controller.
 *
 * The loader itself is static markup/CSS in index.html (so it paints before
 * any JavaScript). This module owns the state machine and drives it:
 *
 *   INITIALISING            JS running, React not mounted yet
 *   LOADING_CRITICAL_ASSETS landing mounted; classroom chunk + Sasha model loading
 *   PREPARING_SCENE         assets settled; waiting for the first painted frame
 *   READY                   loader fades out, hero entrance may start
 *   ERROR                   a critical asset failed or loading stalled
 *
 * Readiness is event-driven (no fixed timers). The only timer is a stall
 * watchdog that turns a hung load into an ERROR with Retry / Continue so
 * users are never trapped behind the loader.
 */
export type BootState =
  'INITIALISING' | 'LOADING_CRITICAL_ASSETS' | 'PREPARING_SCENE' | 'READY' | 'ERROR';

/** Stall watchdog: no critical-asset progress for this long => ERROR. */
const STALL_MS = 20_000;

const FONT_HREF =
  'https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap';

let state: BootState = 'INITIALISING';
let progress: number | null = null;
let sceneSettled = false;
let sceneOk = true;
let modelSettled = false;
let modelOk = true;
let dismissed = false;
let watchdog: ReturnType<typeof setTimeout> | null = null;
const listeners = new Set<() => void>();

function el(): HTMLElement | null {
  return typeof document === 'undefined' ? null : document.getElementById('lws-boot');
}

function render() {
  const root = el();
  if (!root) return;
  root.dataset.state = state;
  const bar = root.querySelector<HTMLElement>('.lws-boot__bar');
  if (bar) {
    if (progress === null) {
      bar.dataset.mode = 'indeterminate';
      bar.style.removeProperty('--p');
    } else {
      bar.dataset.mode = 'determinate';
      bar.style.setProperty('--p', String(Math.max(0, Math.min(1, progress))));
    }
  }
}

function set(next: BootState) {
  if (state === next) return;
  state = next;
  render();
  listeners.forEach((l) => l());
}

function armWatchdog() {
  if (watchdog) clearTimeout(watchdog);
  watchdog = setTimeout(() => {
    if (state !== 'READY' && state !== 'ERROR')
      fail('Loading is taking longer than expected.');
  }, STALL_MS);
}

function fail(message: string) {
  const msg = el()?.querySelector('.lws-boot__error-msg');
  if (msg) msg.textContent = message;
  if (watchdog) clearTimeout(watchdog);
  set('ERROR');
}

function hideLoader() {
  const root = el();
  if (!root) return;
  root.classList.add('is-done');
  const remove = () => root.remove();
  root.addEventListener('transitionend', remove, { once: true });
  // transitionend never fires if the tab is hidden / motion is reduced.
  setTimeout(remove, 600);
}

function evaluate() {
  if (state === 'READY' || dismissed) return;
  if (!sceneSettled || !modelSettled) return;
  if (!sceneOk) return fail('The 3D classroom could not start on this device.');
  if (!modelOk) return fail('Sasha could not be loaded.');
  set('PREPARING_SCENE');
  // Wait for the frame that actually contains the classroom to be painted.
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (watchdog) clearTimeout(watchdog);
      set('READY');
      hideLoader();
    }),
  );
}

export const boot = {
  getState: (): BootState => state,
  /** True once the hero experience may start animating (loader gone or dismissed). */
  isReady: (): boolean => state === 'READY' || dismissed,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => void listeners.delete(l);
  },
  /** React has mounted the landing page; critical asset loading is under way. */
  assetsStarted() {
    if (state !== 'INITIALISING') return;
    set('LOADING_CRITICAL_ASSETS');
    armWatchdog();
  },
  /** Real download fraction of the critical Sasha model (only when computable). */
  modelProgress(fraction: number) {
    progress = fraction;
    render();
    armWatchdog();
  },
  sceneReady(ok = true) {
    sceneSettled = true;
    sceneOk = ok;
    evaluate();
  },
  modelReady(ok = true) {
    modelSettled = true;
    modelOk = ok;
    progress = ok ? 1 : progress;
    render();
    evaluate();
  },
  /** User chose "Continue anyway" after an error. */
  dismiss() {
    dismissed = true;
    if (watchdog) clearTimeout(watchdog);
    hideLoader();
    listeners.forEach((l) => l());
  },
};

/** Called once from the entry point, before React renders. */
export function initBoot() {
  // Non-blocking web font: injected after boot instead of a render-blocking <link>.
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = FONT_HREF;
  document.head.appendChild(link);

  const root = el();
  root?.addEventListener('click', (e) => {
    const action = (e.target as HTMLElement).closest<HTMLElement>('[data-action]')
      ?.dataset.action;
    if (action === 'retry') window.location.reload();
    else if (action === 'continue') boot.dismiss();
  });
  render();
}
