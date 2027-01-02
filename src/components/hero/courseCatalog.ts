/**
 * Verified Course Catalog (Phase 0 / Phase 6)
 *
 * Strictly contains only real courses and verified destinations from
 * sashainfinity.com (matching SiteFooter.tsx). No invented routes or names.
 */

export interface CourseBookSpec {
  id: string;
  title: string;
  shortSpine: string;
  category: string;
  href: string | null;
  requiresAuth: boolean;
  available: boolean;
  /** Shelf tier index (0 = bottom, 3 = top). */
  shelfIndex: 0 | 1 | 2 | 3;
  /** Local X offset along the shelf width (-0.75 .. +0.75). */
  localX: number;
  /** Slight Y-axis yaw for natural shelf presentation. */
  rotY: number;
  height: number;
  thickness: number;
  depth: number;
  coverColor: string;
  accentColor: string;
  textColor: string;
}

export const COURSE_CATALOG: ReadonlyArray<CourseBookSpec> = [
  // Shelf 3 (top, unobstructed, most prominent from camera)
  {
    id: 'full-stack-development',
    title: 'Full Stack Development',
    shortSpine: 'FULL STACK DEV',
    category: 'Development',
    href: 'https://sashainfinity.com/courses/full-stack-development-with-ai-tamil',
    requiresAuth: false,
    available: true,
    shelfIndex: 3,
    localX: -0.46,
    rotY: -0.06,
    height: 0.35,
    thickness: 0.082,
    depth: 0.25,
    coverColor: '#FF7A00',
    accentColor: '#FFFFFF',
    textColor: '#FFFFFF',
  },
  {
    id: 'react-js-mastery',
    title: 'React JS Mastery',
    shortSpine: 'REACT JS MASTERY',
    category: 'Frontend',
    href: 'https://sashainfinity.com/courses/react-js-mastery-tamil',
    requiresAuth: false,
    available: true,
    shelfIndex: 3,
    localX: -0.35,
    rotY: -0.04,
    height: 0.33,
    thickness: 0.074,
    depth: 0.24,
    coverColor: '#FFFFFF',
    accentColor: '#FF7A00',
    textColor: '#2A1F17',
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics',
    shortSpine: 'DATA ANALYTICS',
    category: 'Analytics',
    href: 'https://sashainfinity.com/courses/data-analytics-ms-excel',
    requiresAuth: false,
    available: true,
    shelfIndex: 3,
    localX: -0.24,
    rotY: -0.05,
    height: 0.34,
    thickness: 0.078,
    depth: 0.24,
    coverColor: '#E86500',
    accentColor: '#FFF8F0',
    textColor: '#FFFFFF',
  },
  // Shelf 2 (upper-middle, split by center divider at x = 0)
  {
    id: 'ai-powered-learning',
    title: 'AI-Powered Learning',
    shortSpine: 'AI LEARNING',
    category: 'Artificial Intelligence',
    href: 'https://sashainfinity.com/courses/full-stack-development-with-ai-beginner-tamil',
    requiresAuth: false,
    available: true,
    shelfIndex: 2,
    localX: -0.44,
    rotY: -0.14,
    height: 0.34,
    thickness: 0.08,
    depth: 0.25,
    coverColor: '#FFF8F0',
    accentColor: '#E86500',
    textColor: '#2A1F17',
  },
  {
    id: 'interactive-3d-ar',
    title: 'Interactive 3D / AR Learning',
    shortSpine: '3D / AR LEARNING',
    category: 'Meiporul AR',
    href: 'https://sashainfinity.com/meiporul-ar',
    requiresAuth: false,
    available: true,
    shelfIndex: 2,
    localX: 0.34,
    rotY: -0.16,
    height: 0.32,
    thickness: 0.072,
    depth: 0.24,
    coverColor: '#FF7A00',
    accentColor: '#FFF8F0',
    textColor: '#FFFFFF',
  },
  // Shelf 1 (lower-middle, open span)
  {
    id: 'course-bundles',
    title: 'Course Bundles',
    shortSpine: 'COURSE BUNDLES',
    category: 'Programs',
    href: 'https://sashainfinity.com/bundles',
    requiresAuth: false,
    available: true,
    shelfIndex: 1,
    localX: -0.32,
    rotY: -0.05,
    height: 0.33,
    thickness: 0.076,
    depth: 0.24,
    coverColor: '#FFB15E',
    accentColor: '#2A1F17',
    textColor: '#2A1F17',
  },
  {
    id: 'paid-courses',
    title: 'All Courses',
    shortSpine: 'ALL COURSES',
    category: 'Catalog',
    href: 'https://sashainfinity.com/courses',
    requiresAuth: false,
    available: true,
    shelfIndex: 1,
    localX: -0.2,
    rotY: -0.04,
    height: 0.35,
    thickness: 0.084,
    depth: 0.25,
    coverColor: '#FFFFFF',
    accentColor: '#FF7A00',
    textColor: '#2A1F17',
  },
  // Shelf 0 (bottom, split by center divider at x = 0)
  {
    id: 'membership',
    title: 'Membership',
    shortSpine: 'MEMBERSHIP',
    category: 'Access Plan',
    href: 'https://sashainfinity.com/membership',
    requiresAuth: false,
    available: true,
    shelfIndex: 0,
    localX: -0.4,
    rotY: -0.15,
    height: 0.34,
    thickness: 0.08,
    depth: 0.24,
    coverColor: '#2A1F17',
    accentColor: '#FF7A00',
    textColor: '#FFFFFF',
  },
];
