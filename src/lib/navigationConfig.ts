/**
 * Reusable Navigation Configuration (Level 1 — Navigation Preservation)
 *
 * Centralizes all verified existing navigation items across landing, auth,
 * and authenticated app states without inventing destinations or bypassing auth.
 */

export type NavigationType = 'SECTION' | 'ROUTE' | 'ACTION';

export type AuthRequirement = 'public' | 'unauthenticated' | 'authenticated' | 'any';

export type AppViewState = 'landing' | 'auth' | 'chat' | 'profile';

export type NavigationActionId =
  | 'scroll-top'
  | 'open-auth'
  | 'back-to-home'
  | 'generate-lesson'
  | 'open-profile'
  | 'sign-out';

export interface ActiveStateContext {
  view: AppViewState;
  activeSection?: string | null;
}

export interface NavigationItem {
  id: string;
  order?: string;
  label: string;
  destination: string;
  type: NavigationType;
  authRequirement: AuthRequirement;
  actionId?: NavigationActionId;
  isActive: (ctx: ActiveStateContext) => boolean;
}

export const LANDING_SECTION_ITEMS: ReadonlyArray<NavigationItem> = [
  {
    id: 'nav-home',
    order: '00',
    label: 'Home',
    destination: '#top',
    type: 'SECTION',
    authRequirement: 'any',
    actionId: 'scroll-top',
    isActive: ({ view, activeSection }) =>
      view === 'landing' && (!activeSection || activeSection === '#top'),
  },
  {
    id: 'nav-how-it-works',
    order: '01',
    label: 'How It Works',
    destination: '#how',
    type: 'SECTION',
    authRequirement: 'any',
    isActive: ({ view, activeSection }) => view === 'landing' && activeSection === '#how',
  },
  {
    id: 'nav-topics',
    order: '02',
    label: 'Topics',
    destination: '#topics',
    type: 'SECTION',
    authRequirement: 'any',
    isActive: ({ view, activeSection }) =>
      view === 'landing' && activeSection === '#topics',
  },
  {
    id: 'nav-about',
    order: '03',
    label: 'About',
    destination: '#about',
    type: 'SECTION',
    authRequirement: 'any',
    isActive: ({ view, activeSection }) =>
      view === 'landing' && activeSection === '#about',
  },
];

export const LANDING_ACTION_ITEMS: ReadonlyArray<NavigationItem> = [
  {
    id: 'nav-get-started',
    label: 'Get Started',
    destination: 'action:open-auth',
    type: 'ACTION',
    authRequirement: 'any',
    actionId: 'open-auth',
    isActive: ({ view }) => view === 'auth' || view === 'chat',
  },
];

export const AUTH_NAVIGATION_ITEMS: ReadonlyArray<NavigationItem> = [
  {
    id: 'nav-back-to-home',
    label: 'Back to Home',
    destination: '#top',
    type: 'ACTION',
    authRequirement: 'unauthenticated',
    actionId: 'back-to-home',
    isActive: ({ view }) => view === 'landing',
  },
];

export const APP_NAVIGATION_ITEMS: ReadonlyArray<NavigationItem> = [
  {
    id: 'nav-generate-lesson',
    label: 'Generate Lesson',
    destination: 'action:generate-lesson',
    type: 'ACTION',
    authRequirement: 'authenticated',
    actionId: 'generate-lesson',
    isActive: ({ view }) => view === 'chat',
  },
  {
    id: 'nav-profile',
    label: 'Profile',
    destination: 'action:open-profile',
    type: 'ACTION',
    authRequirement: 'authenticated',
    actionId: 'open-profile',
    isActive: ({ view }) => view === 'profile',
  },
  {
    id: 'nav-sign-out',
    label: 'Sign out',
    destination: 'action:sign-out',
    type: 'ACTION',
    authRequirement: 'authenticated',
    actionId: 'sign-out',
    isActive: () => false,
  },
];

export function getNavigationItemsForVariant(
  variant: 'landing' | 'auth' | 'app',
  isAuthenticated: boolean,
): ReadonlyArray<NavigationItem> {
  if (variant === 'landing') {
    return LANDING_SECTION_ITEMS;
  }
  if (variant === 'auth') {
    return AUTH_NAVIGATION_ITEMS.filter(
      (item) =>
        item.authRequirement === 'any' ||
        item.authRequirement === 'public' ||
        (!isAuthenticated && item.authRequirement === 'unauthenticated'),
    );
  }
  return APP_NAVIGATION_ITEMS.filter(
    (item) =>
      item.authRequirement === 'any' ||
      (isAuthenticated && item.authRequirement === 'authenticated'),
  );
}
