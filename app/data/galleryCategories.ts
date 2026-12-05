// Gallery categories for Bontle Ka Nthabi Beauty Academy.
// Each category maps to a folder of images under /public/images/gallery/<slug>/
// and is rendered as a slideshow on the Gallery page.

export interface GalleryCategory {
  slug: string;
  title: string;
  description: string;
  images: string[];
}

/** Build the sequential image paths for a category folder. */
function images(slug: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return `/images/gallery/${slug}/${slug}-${n}.webp`;
  });
}

export const galleryCategories: GalleryCategory[] = [
  {
    slug: 'makeup-artistry',
    title: 'Makeup Artistry',
    description: 'Creative makeup looks by our makeup artistry students and trainers.',
    images: images('makeup-artistry', 12)
  },
  {
    slug: 'nail-technology',
    title: 'Nail Technology',
    description: 'Nail art designs and nail technology work created by our students.',
    images: images('nail-technology', 9)
  },
  {
    slug: 'student-work-showcase',
    title: 'Student Work Showcase',
    description: "A showcase of our students' exceptional beauty work across disciplines.",
    images: images('student-work-showcase', 12)
  },
  {
    slug: 'workshop-sessions',
    title: 'Workshop Sessions',
    description: 'Learning new techniques together in our specialised workshop sessions.',
    images: images('workshop-sessions', 9)
  },
  {
    slug: 'student-achievements',
    title: '2025 Graduation & Achievements',
    description: 'Our 2025 graduates and the milestones they reached at the academy.',
    images: images('student-achievements', 1)
  },
  {
    slug: 'academy-awards',
    title: 'Academy Awards',
    description: 'Recognition and awards earned by the academy and its community.',
    images: images('academy-awards', 2)
  }
];
