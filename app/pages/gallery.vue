<template>
  <div class="min-h-screen bg-light-beige dark:bg-bg-dark">
    <!-- Header Section -->
    <section class="bg-gradient-to-r from-primary-green to-accent-gold text-white py-16">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h1 class="text-4xl font-bold mb-4">Gallery</h1>
          <p class="text-xl">Our work, our workshops, and our students' achievements</p>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="py-16">
      <div class="container mx-auto px-4">
        <div class="max-w-6xl mx-auto">
          <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-12">Our Work &amp; Achievements</h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-10">
            <div v-for="category in galleryCategories" :key="category.slug">
              <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-1">{{ category.title }}</h3>
              <p class="text-gray-600 dark:text-gray-300 mb-4">{{ category.description }}</p>
              <CourseSlideshow :images="category.images" :title="category.title" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Student Achievements / 2025 graduates -->
    <section class="py-16 bg-white dark:bg-gray-800">
      <div class="container mx-auto px-4">
        <div class="max-w-4xl mx-auto text-center">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-4">Our 2025 Graduates</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-10">
            Celebrating another successful cohort — now working in the beauty industry.
          </p>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <div
              v-for="grad in graduates"
              :key="grad.name"
              class="bg-gray-50 dark:bg-gray-700 rounded-lg p-6"
            >
              <h3 class="text-lg font-bold text-gray-800 dark:text-gray-200">{{ grad.name }}</h3>
              <span class="inline-block mt-2 bg-accent-gold text-white px-3 py-1 rounded-full text-sm">{{ grad.status }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to Action -->
    <section class="py-16 bg-gray-50 dark:bg-gray-700">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">Join Our Community</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-8">
            Become part of our growing family of beauty professionals. View our courses to see what you could achieve.
          </p>
          <div class="flex flex-col sm:flex-row justify-center gap-4">
            <NuxtLink to="/application" class="bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark dark:hover:bg-opacity-90 font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              Apply Now
            </NuxtLink>
            <NuxtLink to="/courses" class="bg-white dark:bg-gray-700 text-primary-green dark:text-accent-gold border border-primary-green dark:border-accent-gold hover:bg-gray-50 dark:hover:bg-gray-600 font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              View Courses
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import { galleryCategories } from '~/data/galleryCategories';
import CourseSlideshow from '~/components/ui/CourseSlideshow.vue';

const graduates = [
  { name: 'Kelebogile Tsholo', status: 'Employed' },
  { name: 'Blessing Tapala', status: 'Employed' }
];

setCustomSeoMeta({
  title: 'Beauty Academy Gallery | Student Work & Achievements | BKN Beauty Academy',
  description: 'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy, plus our 2025 graduates now working in the beauty industry.',
  keywords: 'beauty academy gallery, student work, nail art designs, makeup artistry, workshop sessions, beauty course results, student achievements',
  ogTitle: 'Beauty Academy Gallery | BKN Beauty Academy',
  ogDescription: 'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg',
  twitterTitle: 'Beauty Academy Gallery | BKN Beauty Academy',
  twitterDescription: 'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-01.jpg'
});
</script>
