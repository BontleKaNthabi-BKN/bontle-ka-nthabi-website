// Course catalogue for Bontle Ka Nthabi Beauty Academy.
// Single source of truth for prices, durations and module rules.
// Prices are 2027 prices taken verbatim from the academy's update brief.

export interface ShortCourse {
  id: string;
  slug: string;
  name: string;
  /** Course fee in South African Rand. */
  price: number;
  /** Registration fee in Rand (uniform required in addition). */
  registrationFee: number;
  /** Emoji icon used on cards. */
  icon: string;
  blurb: string;
  /** Hero image path for the detail page. */
  image: string;
}

export interface FullCourse {
  id: string;
  slug: string;
  name: string;
  /** Course fee in South African Rand. */
  price: number;
  /** Registration fee in Rand. Zero means registration is included. */
  registrationFee: number;
  durationMonths: number;
  /** Number of short-course modules the course covers. */
  moduleCount: number;
  /**
   * 'choose' — the student picks exactly `moduleCount` short courses.
   * 'all' — every short course is included (the complete programme).
   */
  moduleMode: 'choose' | 'all';
  blurb: string;
  includes: string[];
  image: string;
}

export const shortCourses: ShortCourse[] = [
  {
    id: 'makeup',
    slug: 'makeup',
    name: 'Makeup',
    price: 4000,
    registrationFee: 500,
    icon: '💄',
    blurb: 'Professional makeup application for bridal, fashion, photographic and everyday looks.',
    image: '/images/gallery/makeup-artistry/makeup-artistry-01.webp'
  },
  {
    id: 'nail-technology',
    slug: 'nail-technology',
    name: 'Nail Technology',
    price: 5000,
    registrationFee: 500,
    icon: '💅',
    blurb: 'Manicure, pedicure, gel and acrylic techniques, plus creative nail art designs.',
    image: '/images/gallery/nail-technology/nail-technology-01.webp'
  },
  {
    id: 'eyelashes',
    slug: 'eyelashes',
    name: 'Eyelashes',
    price: 2500,
    registrationFee: 500,
    icon: '👁️',
    blurb: 'Classic and volume eyelash extension application, care and removal.',
    image: '/images/gallery/makeup-artistry/makeup-artistry-05.webp'
  },
  {
    id: 'waxing',
    slug: 'waxing',
    name: 'Waxing',
    price: 2500,
    registrationFee: 500,
    icon: '🪒',
    blurb: 'Safe, professional hair-removal techniques for face and body.',
    image: '/images/gallery/student-work-showcase/student-work-showcase-01.webp'
  },
  {
    id: 'facial',
    slug: 'facial',
    name: 'Facial',
    price: 2500,
    registrationFee: 500,
    icon: '🧖',
    blurb: 'Skin analysis, cleansing, exfoliation and facial treatment routines.',
    image: '/images/gallery/student-work-showcase/student-work-showcase-02.webp'
  },
  {
    id: 'massage',
    slug: 'massage',
    name: 'Massage',
    price: 2500,
    registrationFee: 500,
    icon: '💆',
    blurb: 'Relaxation and therapeutic massage fundamentals and practice.',
    image: '/images/gallery/student-work-showcase/student-work-showcase-03.webp'
  }
];

export const fullCourses: FullCourse[] = [
  {
    id: '3-month',
    slug: '3-month',
    name: '3-Month Course',
    price: 12000,
    registrationFee: 500,
    durationMonths: 3,
    moduleCount: 3,
    moduleMode: 'choose',
    blurb: 'A focused programme: choose any three short courses as your modules.',
    includes: ['3 short-course modules of your choice'],
    image: '/images/gallery/student-work-showcase/student-work-showcase-04.webp'
  },
  {
    id: '6-month',
    slug: '6-month',
    name: '6-Month Course',
    price: 15000,
    registrationFee: 500,
    durationMonths: 6,
    moduleCount: 4,
    moduleMode: 'choose',
    blurb: 'A broader programme: choose any four short courses as your modules.',
    includes: ['4 short-course modules of your choice'],
    image: '/images/gallery/makeup-artistry/makeup-artistry-02.webp'
  },
  {
    id: 'full-course',
    slug: 'full-course',
    name: 'Full Course',
    price: 24000,
    registrationFee: 0,
    durationMonths: 11,
    moduleCount: 6,
    moduleMode: 'all',
    blurb: 'The complete programme covering all six disciplines over eleven months.',
    includes: ['All six short courses', 'Starter kit', 'Uniform', 'Free registration'],
    image: '/images/gallery/nail-technology/nail-technology-02.webp'
  }
];

export function getShortCourseBySlug(slug: string): ShortCourse | undefined {
  return shortCourses.find((c) => c.slug === slug);
}

export function getFullCourseBySlug(slug: string): FullCourse | undefined {
  return fullCourses.find((c) => c.slug === slug);
}

export function isValidModuleSelection(course: FullCourse, moduleSlugs: string[]): boolean {
  if (course.moduleMode === 'all') {
    return moduleSlugs.length === shortCourses.length;
  }
  return moduleSlugs.length === course.moduleCount;
}

export type CourseSelectionInput =
  | { kind: 'short'; course: ShortCourse }
  | { kind: 'full'; course: FullCourse; modules: ShortCourse[] };

export function composeCourseSelection(input: CourseSelectionInput): string {
  if (input.kind === 'short') {
    return `Short Course: ${input.course.name}`;
  }
  const { course, modules } = input;
  const names = modules.map((m) => m.name).join(', ');
  return `${course.name} (${course.durationMonths} months, ${course.moduleCount} modules): ${names}`;
}
