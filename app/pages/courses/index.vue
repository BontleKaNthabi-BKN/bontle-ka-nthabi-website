<template>
  <div class="min-h-screen bg-light-beige dark:bg-bg-dark">
    <!-- Header Section -->
    <section class="bg-gradient-to-r from-primary-green to-accent-gold text-white py-16">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h1 class="text-4xl font-bold mb-4">Our Courses</h1>
          <p class="text-xl">Choose a short course, or build a full course from the modules you want</p>
        </div>
      </div>
    </section>

    <!-- Full Courses -->
    <section class="py-16">
      <div class="container mx-auto px-4">
        <div class="max-w-5xl mx-auto">
          <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-4">Full Courses</h2>
          <p class="text-center text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
            A full course is made up of short courses. Pick the duration that suits you and choose your modules when you apply.
          </p>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div
              v-for="course in fullCourses"
              :key="course.slug"
              class="bg-white dark:bg-gray-800 rounded-lg shadow-lg dark:shadow-gray-900 p-6 flex flex-col hover:shadow-xl dark:hover:shadow-gray-800 transition-shadow"
            >
              <h3 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">{{ course.name }}</h3>
              <p class="text-2xl font-bold text-primary-green dark:text-accent-gold mb-1">R{{ course.price.toLocaleString('en-ZA') }}</p>
              <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {{ course.durationMonths }} months ·
                {{ course.moduleMode === 'all' ? 'all 6 modules' : `${course.moduleCount} modules` }}
              </p>
              <p class="text-gray-600 dark:text-gray-300 mb-4">{{ course.blurb }}</p>
              <ul class="text-sm text-gray-600 dark:text-gray-300 mb-6 space-y-1">
                <li v-for="item in course.includes" :key="item" class="flex items-start">
                  <span class="text-primary-green dark:text-accent-gold mr-2">✓</span>{{ item }}
                </li>
              </ul>
              <NuxtLink
                :to="`/courses/${course.slug}`"
                class="mt-auto inline-block text-center bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark font-medium py-2.5 px-4 rounded-full transition duration-300"
              >
                View details
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Short Courses -->
    <section class="py-16 bg-white dark:bg-gray-800">
      <div class="container mx-auto px-4">
        <div class="max-w-5xl mx-auto">
          <h2 class="text-3xl font-bold text-center text-gray-800 dark:text-gray-200 mb-4">Short Courses</h2>
          <p class="text-center text-gray-600 dark:text-gray-300 max-w-2xl mx-auto mb-12">
            Each short course can be taken on its own, or used as a module in a full course.
            Registration is R500 and a uniform is required.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            <div
              v-for="course in shortCourses"
              :key="course.slug"
              class="bg-gray-50 dark:bg-gray-700 rounded-lg shadow dark:shadow-gray-900 p-6 flex flex-col hover:shadow-lg transition-shadow"
            >
              <div class="text-4xl mb-3" aria-hidden="true">{{ course.icon }}</div>
              <h3 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-1">{{ course.name }}</h3>
              <p class="text-lg font-bold text-primary-green dark:text-accent-gold mb-1">R{{ course.price.toLocaleString('en-ZA') }}</p>
              <p class="text-xs text-gray-500 dark:text-gray-400 mb-3">+ R{{ course.registrationFee }} registration · uniform required</p>
              <p class="text-gray-600 dark:text-gray-300 mb-6">{{ course.blurb }}</p>
              <NuxtLink
                :to="`/courses/${course.slug}`"
                class="mt-auto inline-block text-center text-primary-green dark:text-accent-gold font-medium hover:underline"
              >
                View details →
              </NuxtLink>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Accreditation Section -->
    <section class="py-16 bg-gray-50 dark:bg-gray-700">
      <div class="container mx-auto px-4">
        <div class="max-w-4xl mx-auto text-center">
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">Accredited Programmes</h2>
          <p class="text-gray-600 dark:text-gray-300 mb-8">
            Our courses are accredited through collaboration with recognised institutions, ensuring quality training that meets industry standards.
          </p>
          <div class="flex flex-wrap justify-center gap-4">
            <span class="bg-primary-green text-white px-4 py-2 rounded-full">Industry Recognised</span>
            <span class="bg-primary-green text-white px-4 py-2 rounded-full">Certificate on Completion</span>
            <span class="bg-primary-green text-white px-4 py-2 rounded-full">Trending Skills</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Call to Action -->
    <section class="py-16 bg-gradient-to-r from-primary-green to-accent-gold text-white">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-3xl font-bold mb-6">Ready to Start Your Beauty Career?</h2>
          <p class="mb-8">Explore our courses and take the first step towards a rewarding career in the beauty industry.</p>
          <div class="flex flex-col sm:flex-row justify-center gap-4">
            <NuxtLink to="/application" class="bg-white text-primary-green hover:bg-gray-100 font-bold py-3 px-8 rounded-full text-lg transition duration-300">
              Apply Now
            </NuxtLink>
            <NuxtLink to="/contact" class="bg-transparent border-2 border-white hover:bg-white hover:text-primary-green font-bold py-3 px-8 rounded-full text-lg transition duration-300">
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
import { shortCourses, fullCourses } from '~/data/courses';

setCustomSeoMeta({
  title: 'Beauty Courses in South Africa | Short & Full Courses | BKN Beauty Academy',
  description: 'Short courses in Makeup, Nail Technology, Eyelashes, Waxing, Facials and Massage, plus 3-month, 6-month and full courses. Build the course you want and apply today.',
  keywords: 'beauty courses south africa, makeup course, nail technology course, eyelash course, waxing course, facial course, massage course, full beauty course, short beauty courses',
  ogTitle: 'Beauty Courses in South Africa | BKN Beauty Academy',
  ogDescription: 'Short courses and full courses in makeup, nails, eyelashes, waxing, facials and massage. Build the course you want and apply today.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg',
  twitterTitle: 'Beauty Courses in South Africa | BKN Beauty Academy',
  twitterDescription: 'Short courses and full courses in makeup, nails, eyelashes, waxing, facials and massage.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-01.jpg'
});
</script>
