<template>
  <div class="min-h-screen bg-light-beige dark:bg-bg-dark">
    <!-- Hero Section (kept) -->
    <section class="relative bg-gradient-to-r from-primary-green to-accent-gold text-white">
      <div class="container mx-auto px-4 py-24">
        <div class="max-w-3xl mx-auto text-center">
          <h1 class="text-5xl font-bold mb-6">Crafting Careers in Beauty</h1>
          <p class="text-xl mb-8">
            Join our accredited beauty academy and start your journey to a rewarding career in the beauty industry
          </p>
          <div class="flex flex-col sm:flex-row justify-center gap-4">
            <NuxtLink to="/application" class="bg-white text-primary-green hover:bg-gray-100 dark:bg-gray-200 dark:text-primary-green dark:hover:bg-gray-300 font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              Apply Now
            </NuxtLink>
            <NuxtLink to="/courses" class="bg-transparent border-2 border-white hover:bg-white hover:text-primary-green dark:border-gray-300 dark:hover:bg-gray-200 dark:hover:text-primary-green font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              View Courses
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- CEO Section -->
    <section class="py-16 bg-white dark:bg-gray-800">
      <div class="container mx-auto px-4">
        <div class="flex flex-col md:flex-row items-center gap-12 max-w-5xl mx-auto">
          <div class="md:w-2/5">
            <img
              src="/images/team/nthabiseng-seerane-ceo.jpg"
              alt="Nthabiseng Seerane, Director &amp; CEO of Bontle Ka Nthabi Beauty Academy"
              class="w-full max-w-sm mx-auto rounded-xl shadow-lg object-cover"
            />
            <p class="text-center mt-4 font-semibold text-gray-800 dark:text-gray-200">Nthabiseng Seerane</p>
            <p class="text-center text-sm text-gray-500 dark:text-gray-400">Director &amp; CEO</p>
          </div>
          <div class="md:w-3/5">
            <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">Meet Our CEO</h2>
            <p class="text-gray-600 dark:text-gray-300 mb-4">
              Bontle Ka Nthabi Beauty Academy is not just a school — it is a dream born from struggle,
              faith and a mother's love. Nthabiseng Seerane started the academy with one vision: to give
              young women and men in Rustenburg and beyond a skill, a certificate and a future.
            </p>
            <p class="text-gray-600 dark:text-gray-300 mb-4">
              From humble beginnings she built the academy step by step — training students in beauty,
              nails, makeup and professionalism, and teaching discipline, entrepreneurship and self-love.
              Today the academy stands as a beacon of empowerment, and its CEO as a Modern Day CEO of the Year.
            </p>
            <p class="text-primary-green dark:text-accent-gold font-semibold italic">"One More Time, Let's Work!"</p>
            <NuxtLink to="/about" class="inline-block mt-4 text-primary-green dark:text-accent-gold font-medium hover:underline">
              Read our full story →
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Programmes Preview -->
    <section class="py-16 bg-gray-50 dark:bg-gray-700">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">Our Courses</h2>
          <p class="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Take a short course on its own, or combine short courses into a full course
          </p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <NuxtLink
            v-for="course in shortCourses"
            :key="course.slug"
            :to="`/courses/${course.slug}`"
            class="bg-white dark:bg-gray-600 rounded-lg shadow p-5 text-center hover:shadow-lg transition-shadow"
          >
            <div class="text-4xl mb-2" aria-hidden="true">{{ course.icon }}</div>
            <h3 class="font-bold text-gray-800 dark:text-gray-200">{{ course.name }}</h3>
            <p class="text-sm text-primary-green dark:text-accent-gold mt-1">R{{ course.price.toLocaleString('en-ZA') }}</p>
          </NuxtLink>
        </div>

        <div class="text-center mt-10">
          <NuxtLink to="/courses" class="bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark font-bold py-3 px-8 rounded-full text-lg transition duration-300">
            View full courses from R12,000
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Our Team -->
    <section class="py-16 bg-white dark:bg-gray-800">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">Our Team</h2>
          <p class="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">Learn from experienced beauty professionals</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div v-for="member in team" :key="member.name" class="text-center">
            <img
              v-if="member.image"
              :src="member.image"
              :alt="`${member.name}, ${member.role}`"
              class="w-40 h-40 mx-auto rounded-full object-cover shadow-md"
            />
            <div
              v-else
              class="w-40 h-40 mx-auto rounded-full bg-primary-green text-white flex items-center justify-center text-4xl font-bold shadow-md"
              aria-hidden="true"
            >
              {{ member.initials }}
            </div>
            <h3 class="mt-4 text-lg font-bold text-gray-800 dark:text-gray-200">{{ member.name }}</h3>
            <p class="text-primary-green dark:text-accent-gold">{{ member.role }}</p>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-1">{{ member.field }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Gallery Preview -->
    <section class="py-16 bg-gray-50 dark:bg-gray-700">
      <div class="container mx-auto px-4">
        <div class="text-center mb-12">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">Our Gallery</h2>
          <p class="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Makeup, nail art, workshops and student achievements
          </p>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto">
          <img
            v-for="src in previewImages"
            :key="src"
            :src="src"
            alt="Student work at BKN Beauty Academy"
            loading="lazy"
            decoding="async"
            class="aspect-square object-cover object-center rounded-xl shadow-md hover:shadow-lg transition-shadow duration-300"
          />
        </div>

        <div class="text-center mt-10">
          <NuxtLink to="/gallery" class="bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark font-bold py-3 px-8 rounded-full text-lg transition duration-300">
            View Gallery
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-16 bg-gray-100 dark:bg-gray-900">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">Start Your Beauty Career Today</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-8">
            Join our graduates — like our 2025 cohort, Kelebogile Tsholo and Blessing Tapala, now employed in the industry.
          </p>
          <div class="flex flex-col sm:flex-row justify-center gap-4">
            <NuxtLink to="/application" class="bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              Apply Now
            </NuxtLink>
            <NuxtLink to="/contact" class="bg-white dark:bg-gray-700 text-primary-green dark:text-accent-gold border border-primary-green dark:border-accent-gold hover:bg-gray-50 dark:hover:bg-gray-600 font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              Contact Us
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import { shortCourses } from '~/data/courses';

const team = [
  {
    name: 'Koketso Berries',
    role: 'Makeup Artistry',
    field: 'Makeup artist & trainer',
    image: '/images/team/koketso-berries-makeup.jpg',
    initials: 'KB'
  },
  {
    name: 'Shudufhadzo Rothodi',
    role: 'Nail Technology',
    field: 'Nail technician & trainer',
    image: '/images/team/shudufhadzo-rothodi-nail.png',
    initials: 'SR'
  },
  {
    name: 'Obakeng Thekisho',
    role: 'Hair Care & Styling',
    field: 'Hair care specialist & stylist',
    image: '',
    initials: 'OT'
  }
];

const previewImages = [
  '/images/gallery/makeup-artistry/makeup-artistry-03.jpg',
  '/images/gallery/nail-technology/nail-technology-03.jpg',
  '/images/gallery/student-work-showcase/student-work-showcase-05.jpg',
  '/images/gallery/workshop-sessions/workshop-sessions-01.jpg'
];

setCustomSeoMeta({
  title: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  description: 'Join BKN Beauty Academy for accredited beauty courses in South Africa. Short and full courses in makeup, nails, eyelashes, waxing, facials and massage. Apply today!',
  keywords: 'beauty academy, beauty courses, beauty school, south africa, accredited courses, makeup course, nail technology, eyelash course, waxing, facial, massage, beauty training',
  ogTitle: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  ogDescription: 'Short and full beauty courses in makeup, nails, eyelashes, waxing, facials and massage. Apply today!',
  ogImage: '/images/team/nthabiseng-seerane-ceo.jpg',
  twitterTitle: 'BKN Beauty Academy | Accredited Beauty Courses in South Africa',
  twitterDescription: 'Short and full beauty courses in makeup, nails, eyelashes, waxing, facials and massage.',
  twitterImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg'
});
</script>
