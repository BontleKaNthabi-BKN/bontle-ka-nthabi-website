<template>
  <div class="min-h-screen bg-light-beige dark:bg-bg-dark">
    <!-- Hero -->
    <section class="relative">
      <img :src="course.image" :alt="course.name" class="w-full h-72 md:h-96 object-cover object-center" />
      <div class="absolute inset-0 bg-gradient-to-t from-black/70 to-black/20 flex items-end">
        <div class="container mx-auto px-4 pb-8">
          <NuxtLink to="/courses" class="text-white/80 hover:text-white text-sm">← All courses</NuxtLink>
          <h1 class="text-4xl font-bold text-white mt-2">{{ course.name }}</h1>
          <p class="text-white/90 mt-1">
            <span class="text-2xl font-bold">R{{ course.price.toLocaleString('en-ZA') }}</span>
            <span class="ml-3 text-sm">{{ metaLine }}</span>
          </p>
        </div>
      </div>
    </section>

    <!-- Body -->
    <section class="py-12">
      <div class="container mx-auto px-4">
        <div class="max-w-3xl mx-auto">
          <p class="text-lg text-gray-700 dark:text-gray-300 mb-8">{{ course.blurb }}</p>

          <!-- Short course details -->
          <template v-if="isShort">
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
              <h2 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-3">What's included</h2>
              <ul class="text-gray-600 dark:text-gray-300 space-y-2">
                <li>Course fee: <strong>R{{ course.price.toLocaleString('en-ZA') }}</strong></li>
                <li>Registration fee: <strong>R{{ shortCourse.registrationFee }}</strong></li>
                <li>A uniform is required</li>
              </ul>
            </div>
          </template>

          <!-- Full course details -->
          <template v-else>
            <div class="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
              <h2 class="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">How it works</h2>
              <p class="text-gray-600 dark:text-gray-300 mb-4">
                A module is one short course. This course covers
                <strong>{{ fullCourse.moduleMode === 'all' ? 'all six' : fullCourse.moduleCount }}</strong>
                {{ fullCourse.moduleMode === 'all' ? 'disciplines' : 'modules of your choice' }}.
                {{ fullCourse.moduleMode === 'all' ? 'Every short course below is included.' : 'Pick your modules on the application form.' }}
              </p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div
                  v-for="sc in shortCourses"
                  :key="sc.slug"
                  class="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 rounded-lg p-3"
                >
                  <span class="text-2xl" aria-hidden="true">{{ sc.icon }}</span>
                  <span class="text-gray-800 dark:text-gray-200 font-medium">{{ sc.name }}</span>
                </div>
              </div>
              <ul class="text-gray-600 dark:text-gray-300 space-y-1 mt-6">
                <li v-for="item in fullCourse.includes" :key="item" class="flex items-start">
                  <span class="text-primary-green dark:text-accent-gold mr-2">✓</span>{{ item }}
                </li>
              </ul>
            </div>
          </template>

          <NuxtLink
            :to="applyLink"
            class="inline-block bg-primary-green text-white hover:bg-opacity-90 dark:bg-primary-green-dark font-bold py-3 px-8 rounded-full text-lg transition duration-300"
          >
            Apply / Enrol
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import {
  getShortCourseBySlug,
  getFullCourseBySlug,
  shortCourses,
  type ShortCourse,
  type FullCourse
} from '~/data/courses';

const route = useRoute();
const slug = computed(() => String(route.params.slug));

const shortMatch = computed(() => getShortCourseBySlug(slug.value));
const fullMatch = computed(() => getFullCourseBySlug(slug.value));

if (!shortMatch.value && !fullMatch.value) {
  throw createError({ statusCode: 404, statusMessage: 'Course not found' });
}

const isShort = computed(() => !!shortMatch.value);
// Non-null views for the template (guarded by isShort).
const shortCourse = computed(() => shortMatch.value as ShortCourse);
const fullCourse = computed(() => fullMatch.value as FullCourse);
const course = computed(() => (shortMatch.value ?? fullMatch.value)!);

const metaLine = computed(() =>
  isShort.value
    ? `+ R${shortCourse.value.registrationFee} registration`
    : `${fullCourse.value.durationMonths} months · ${fullCourse.value.moduleMode === 'all' ? 'all 6 modules' : fullCourse.value.moduleCount + ' modules'}`
);

const applyLink = computed(() =>
  isShort.value ? `/application?course=${slug.value}` : `/application?bundle=${slug.value}`
);

setCustomSeoMeta({
  title: `${course.value.name} | BKN Beauty Academy`,
  description: course.value.blurb,
  ogTitle: `${course.value.name} | BKN Beauty Academy`,
  ogDescription: course.value.blurb,
  ogImage: course.value.image,
  twitterTitle: `${course.value.name} | BKN Beauty Academy`,
  twitterDescription: course.value.blurb,
  twitterImage: course.value.image
});
</script>
