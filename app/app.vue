<template>
  <div class="relative isolate flex min-h-screen flex-col text-ink dark:text-bone">
    <!-- Luminous ambient gloss -->
    <div class="ambient" aria-hidden="true">
      <span class="orb orb-1" />
      <span class="orb orb-2" />
      <span class="orb orb-3" />
    </div>

    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-xs focus:font-semibold focus:uppercase focus:tracking-wide focus:text-porcelain"
    >
      Skip to content
    </a>

    <header class="sticky top-0 z-50">
      <Navigation />
    </header>

    <main id="main-content" class="flex-grow">
      <NuxtPage />
    </main>

    <Footer />
  </div>
</template>

<script setup lang="ts">
// Import global components
import Navigation from '~/components/ui/Navigation.vue';
import Footer from '~/components/ui/Footer.vue';

// Import SEO composable
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

// Define organization schema for the beauty academy
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  "name": "BKN Beauty Academy",
  "alternateName": "Beauty Academy",
  "description": "Accredited beauty courses and professional training in South Africa. Join us for certified beauty education and career development.",
  "url": "https://www.bknbeautyacademy.co.za",
  "logo": "/images/logo.png", // Updated to use the new logo image from images folder
  "address": {
    "@type": "PostalAddress",
    "addressCountry": "ZA"
  },
  "email": "nthabi@bknbeautyacademy.co.za",
  "telephone": "+27 63 842 9997",
  "areaServed": "South Africa",
  "knowsAbout": ["beauty courses", "makeup artistry", "nail technology", "eyelash extensions", "waxing", "facials", "massage"],
  "hasCredential": {
    "@type": "EducationalOccupationalCredential",
    "credentialCategory": "Accredited Beauty Certificate"
  },
  "founder": {
    "@type": "Person",
    "name": "Nthabiseng J. Seerane",
    "jobTitle": "Managing Director/Facilitator"
  },
  "offers": {
    "@type": "OfferCatalog",
    "name": "Beauty Courses",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Course",
          "name": "Full Beauty Course"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Course",
          "name": "Makeup Artistry Course"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Course",
          "name": "Nail Technician Course"
        }
      }
    ]
  }
};

// Global metadata
useHead({
  // Pages already include the brand in their titles; do not append it again.
  titleTemplate: '%s',
  meta: [
    { charset: 'utf-8' },
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'description', content: 'Beauty Academy - Crafting careers in beauty through quality education and training' }
  ],
  link: [
    { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
  ],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify(organizationSchema)
    }
  ]
});

// Set default SEO meta for the homepage
setCustomSeoMeta({
  title: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  description: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more. Enroll today!',
  keywords: 'beauty academy, beauty courses, beauty school, south africa, accredited courses, makeup artistry, nail technology, eyelash extensions, waxing, facials, massage, beauty training',
  ogTitle: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  ogDescription: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more.',
  ogImage: '/images/gallery/photos/gallery-05.jpg',
  twitterTitle: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  twitterDescription: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Professional training in makeup, nails, skincare & more.',
  twitterImage: '/images/gallery/photos/gallery-06.jpg'
});
</script>
