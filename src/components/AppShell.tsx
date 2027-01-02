/**
 * AppShell: top-level layout with auth gating + the persistent 3D Sasha stage.
 *
 *   Landing (hero) -> (not authed) AuthScreen (hero) -> (authed) dashboard
 *
 * The stage is mounted ONCE here and never unmounts, so the model glides
 * between the hero pose (landing/login) and the chat dock as the user moves
 * through the journey. Sasha's mood comes from the VoiceContext.
 *
 * Every screen shares ONE header (AppHeader) — same logo, height and styling;
 * only the contextual actions differ per variant.
 */
import { Suspense, lazy, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useVoice } from '../context/VoiceContext';
import LandingPage from './LandingPage';
import type { StageMode } from './SashaStage';
import AppHeader from './AppHeader';
import { LogoMark } from './ui/Logo';
import Spinner from './Spinner';
import { boot } from '../lib/boot';

// Everything below the landing page is split out of the entry bundle so the
// first screen parses and runs far less JavaScript. SashaStage pulls in
// three.js + GLTFLoader, so it is also loaded on demand (and in parallel with
// the landing page, not after it).
const SashaStage = lazy(() => import('./SashaStage'));
const AuthScreen = lazy(() => import('./AuthScreen'));
const ChatHome = lazy(() => import('./ChatHome'));
const ProfilePage = lazy(() => import('./ProfilePage'));

const SCREEN_FALLBACK = (
  <div className="lws-full-loader">
    <Spinner size="md" />
  </div>
);

/** Build initials (e.g. "Sharveshwar R" -> "SR") for the avatar circle. */
function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AppShell() {
  const { user, loading, logout } = useAuth();
  const { mood } = useVoice();
  const [showLanding, setShowLanding] = useState(true);
  const [wasAuthed, setWasAuthed] = useState(false);
  // The navbar "Generate Lesson" CTA opens the modal that lives in ChatHome;
  // a counter trigger lets us fire it from here without prop-drilling state.
  const [lessonTrigger, setLessonTrigger] = useState(0);
  // Authed view: the chat dashboard or the student's profile page.
  const [view, setView] = useState<'chat' | 'profile'>('chat');

  // The landing page never needs the session check, so it is not blocked on
  // /auth/me: Sasha and the hero start immediately while auth resolves.
  const stageMode: StageMode = showLanding
    ? 'hero'
    : loading
      ? 'hidden'
      : !user
        ? 'auth'
        : 'lesson';

  // Critical asset loading begins as soon as the landing page is mounted.
  useEffect(() => {
    boot.assetsStarted();
  }, []);

  // After the hero is ready, warm only the next-step AuthScreen chunk during
  // idle time (ChatHome + games load only once the user enters auth/app).
  useEffect(() => {
    const warm = () => {
      const conn = (navigator as Navigator & { connection?: { saveData?: boolean } })
        .connection;
      if (conn?.saveData) return;
      void import('./AuthScreen');
      if (user) void import('./ChatHome');
    };
    return boot.subscribe(() => {
      if (!boot.isReady()) return;
      const w = window as Window & {
        requestIdleCallback?: (cb: () => void) => number;
      };
      if (w.requestIdleCallback) w.requestIdleCallback(warm);
      else setTimeout(warm, 1500);
    });
  }, [user]);

  useEffect(() => {
    setWasAuthed(!!user);
  }, [user, wasAuthed]);

  // Signing out from the profile always returns to a clean chat state.
  useEffect(() => {
    if (!user) setView('chat');
  }, [user]);

  // Only reachable after the visitor leaves the landing page while the session
  // check is still in flight.
  if (loading && !showLanding) {
    return (
      <div>
        <div className="lws-full-loader">
          <LogoMark size={56} />
          <Spinner size="md" />
          <p className="text-lg font-extrabold tracking-tight text-[color:var(--lws-ink)]">
            Learn With Sasha
          </p>
        </div>
      </div>
    );
  }

  const stage = (
    <Suspense fallback={null}>
      <SashaStage mode={stageMode} mood={mood} />
    </Suspense>
  );

  if (!user) {
    return (
      <div className="lws-marketing-shell">
        {stage}
        <div className={showLanding ? '' : 'hidden'} aria-hidden={!showLanding}>
          <AppHeader
            variant="landing"
            onBrandClick={() => {
              document.getElementById('top')?.scrollIntoView({ behavior: 'smooth' });
            }}
            onGetStarted={() => setShowLanding(false)}
          />
          <LandingPage onGetStarted={() => setShowLanding(false)} />
        </div>
        {!showLanding && (
          <>
            <AppHeader variant="auth" onBrandClick={() => setShowLanding(true)} />
            <Suspense fallback={SCREEN_FALLBACK}>
              <AuthScreen />
            </Suspense>
          </>
        )}
      </div>
    );
  }

  // Authenticated dashboard.
  return (
    <div className="min-h-screen flex flex-col">
      {stage}
      <AppHeader
        variant="app"
        onBrandClick={() => setShowLanding(true)}
        onGenerateLesson={() => {
          // The lesson modal lives in ChatHome — make sure it's mounted
          // before firing the trigger.
          setView('chat');
          setLessonTrigger((n) => n + 1);
        }}
        user={{
          initials: initials(user.display_name || user.username || user.email),
          displayName: user.display_name,
        }}
        onOpenProfile={() => setView('profile')}
        onSignOut={() => void logout()}
      />
      <Suspense fallback={SCREEN_FALLBACK}>
        {view === 'profile' ? (
          <ProfilePage onBack={() => setView('chat')} />
        ) : (
          <ChatHome lessonTrigger={lessonTrigger} />
        )}
      </Suspense>
    </div>
  );
}
