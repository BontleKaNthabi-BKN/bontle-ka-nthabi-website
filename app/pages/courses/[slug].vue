<template>
  <div>
    <!-- Hero -->
    <section class="relative min-h-[52vh] overflow-hidden">
      <img
        :src="course.image"
        :alt="course.name"
        class="absolute inset-0 h-full w-full object-cover object-center"
        fetchpriority="high"
      />
      <div class="absolute inset-0 bg-[radial-gradient(60rem_40rem_at_85%_0%,rgba(45,122,85,0.32),transparent_60%),radial-gradient(50rem_36rem_at_10%_100%,rgba(212,175,55,0.24),transparent_62%),linear-gradient(180deg,rgba(13,23,19,0.28)_0%,rgba(13,23,19,0.68)_55%,#0D1713_100%)]" aria-hidden="true" />
      <div class="wrap relative flex min-h-[52vh] flex-col justify-end pb-12 pt-28 sm:pb-16">
        <NuxtLink to="/courses" class="mb-6 inline-flex items-center gap-2 text-[10px] uppercase tracking-luxe text-bone/70 transition-colors hover:text-gold">
          ← All courses
        </NuxtLink>
        <p class="eyebrow text-gold">
          {{ isShort ? 'Short course' : 'Full programme' }}
          <span class="h-px w-6 bg-gold/60" aria-hidden="true" />
          {{ isShort ? 'Module' : `${fullCourse.durationMonths} months` }}
        </p>
        <div class="mt-4 flex flex-wrap items-end justify-between gap-6">
          <h1 class="display-1 max-w-2xl text-bone">{{ course.name }}</h1>
          <div class="rounded-2xl border border-white/20 bg-white/10 px-5 py-3 text-right shadow-gloss backdrop-blur-md">
            <p class="text-[9px] uppercase tracking-luxe text-bone/60">Course fee</p>
            <p class="mt-1 font-display text-3xl text-gold sm:text-4xl">R{{ formatPrice(course.price) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Body -->
    <section class="section pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
      <div class="wrap grid gap-12 lg:grid-cols-[1fr_380px] lg:gap-16">
        <div>
          <p class="display-3 max-w-2xl text-ink dark:text-bone">{{ course.blurb }}</p>

          <!-- Short course -->
          <template v-if="isShort">
            <div class="mt-12">
              <p class="eyebrow">What's included</p>
              <dl class="mt-6 divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
                <div class="flex items-center justify-between py-4">
                  <dt class="text-sm text-muted dark:text-sand/70">Course fee</dt>
                  <dd class="font-display text-lg text-ink dark:text-bone">R{{ formatPrice(shortCourse.price) }}</dd>
                </div>
                <div class="flex items-center justify-between py-4">
                  <dt class="text-sm text-muted dark:text-sand/70">Registration fee</dt>
                  <dd class="font-display text-lg text-ink dark:text-bone">R{{ formatPrice(shortCourse.registrationFee) }}</dd>
                </div>
                <div class="flex items-center justify-between py-4">
                  <dt class="text-sm text-muted dark:text-sand/70">Uniform</dt>
                  <dd class="font-display text-lg text-ink dark:text-bone">Required</dd>
                </div>
                <div class="flex items-center justify-between py-4">
                  <dt class="text-sm text-muted dark:text-sand/70">Certificate</dt>
                  <dd class="font-display text-lg text-ink dark:text-bone">On completion</dd>
                </div>
              </dl>
            </div>

            <div class="card mt-10 p-6 sm:p-8">
              <p class="eyebrow">Counts toward a full course</p>
              <p class="body-copy mt-4">
                This short course is also a module inside our full programmes. Begin here and carry
                the credit into a 3-month, 6-month or full course whenever you are ready.
              </p>
              <NuxtLink to="/courses" class="link-arrow mt-5">See full programmes</NuxtLink>
            </div>
          </template>

          <!-- Full course -->
          <template v-else>
            <div class="mt-12">
              <p class="eyebrow">How it works</p>
              <p class="body-copy mt-4 max-w-2xl">
                A module is one short course. This programme covers
                <strong class="font-medium text-ink dark:text-bone">
                  {{ fullCourse.moduleMode === 'all' ? 'all six' : fullCourse.moduleCount }}
                </strong>
                {{ fullCourse.moduleMode === 'all' ? 'disciplines' : 'modules of your choice' }}.
                {{ fullCourse.moduleMode === 'all'
                  ? 'Every short course below is included.'
                  : 'You pick your modules on the application form.' }}
              </p>

              <div class="mt-8 grid gap-3 sm:grid-cols-2">
                <NuxtLink
                  v-for="(sc, i) in shortCourses"
                  :key="sc.slug"
                  :to="`/courses/${sc.slug}`"
                  class="group flex items-center gap-4 rounded-2xl border border-white/60 bg-white/50 p-3 backdrop-blur-sm transition-all duration-300 hover:border-champagne/50 hover:bg-white/80 dark:border-white/10 dark:bg-white/5 dark:hover:bg-white/10"
                >
                  <span class="font-display text-xs italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</span>
                  <span class="h-11 w-11 shrink-0 overflow-hidden rounded-full">
                    <img :src="sc.image" :alt="sc.name" loading="lazy" class="h-full w-full object-cover" />
                  </span>
                  <span class="text-sm font-medium text-ink dark:text-bone">{{ sc.name }}</span>
                </NuxtLink>
              </div>
            </div>

            <div class="mt-10">
              <p class="eyebrow">Included</p>
              <ul class="mt-5 grid gap-3 sm:grid-cols-2">
                <li
                  v-for="item in fullCourse.includes"
                  :key="item"
                  class="flex items-start gap-3 text-sm text-muted dark:text-sand/70"
                >
                  <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
                  {{ item }}
                </li>
              </ul>
            </div>
          </template>
        </div>

        <!-- Sidebar -->
        <aside class="lg:sticky lg:top-28 lg:self-start">
          <div class="card p-6 sm:p-8">
            <p class="eyebrow">At a glance</p>
            <dl class="mt-5 space-y-4 text-sm">
              <div class="flex items-start justify-between gap-4">
                <dt class="text-muted dark:text-sand/70">Course fee</dt>
                <dd class="font-display text-lg text-ink dark:text-bone">R{{ formatPrice(course.price) }}</dd>
              </div>
              <div class="flex items-start justify-between gap-4">
                <dt class="text-muted dark:text-sand/70">Registration</dt>
                <dd class="text-ink dark:text-bone">
                  {{ isShort
                    ? `R${shortCourse.registrationFee}`
                    : fullCourse.registrationFee === 0
                      ? 'Included'
                      : `R${fullCourse.registrationFee}` }}
                </dd>
              </div>
              <div class="flex items-start justify-between gap-4">
                <dt class="text-muted dark:text-sand/70">Duration</dt>
                <dd class="text-ink dark:text-bone">{{ isShort ? 'Short course' : `${fullCourse.durationMonths} months` }}</dd>
              </div>
              <div class="flex items-start justify-between gap-4">
                <dt class="text-muted dark:text-sand/70">Study mode</dt>
                <dd class="text-right text-ink dark:text-bone">On campus, Rustenburg</dd>
              </div>
            </dl>

            <NuxtLink :to="applyLink" class="btn-dark mt-7 w-full">Apply / Enrol</NuxtLink>
            <NuxtLink to="/enquiry" class="btn-ghost mt-4 w-full justify-center">Ask a question</NuxtLink>

            <p class="mt-6 border-t border-line pt-5 text-[10px] leading-relaxed uppercase tracking-wide text-taupe dark:border-line-dark dark:text-sand/45">
              A uniform is required. Our team will confirm dates and payment options with you.
            </p>
          </div>
        </aside>
      </div>
    </section>

    <!-- More courses -->
    <section class="border-t border-line py-16 dark:border-line-dark sm:py-20">
      <div class="wrap">
        <div class="flex items-end justify-between gap-6">
          <h2 class="display-3 text-ink dark:text-bone">Keep exploring</h2>
          <NuxtLink to="/courses" class="link-arrow">All courses</NuxtLink>
        </div>
        <div class="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          <NuxtLink
            v-for="sc in relatedCourses"
            :key="sc.slug"
            :to="`/courses/${sc.slug}`"
            class="group"
          >
            <div class="image-frame aspect-square rounded-full">
              <img :src="sc.image" :alt="sc.name" loading="lazy" />
            </div>
            <p class="mt-3 text-center font-display text-base text-ink dark:text-bone">{{ sc.name }}</p>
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
const shortCourse = computed(() => shortMatch.value as ShortCourse);
const fullCourse = computed(() => fullMatch.value as FullCourse);
const course = computed(() => (shortMatch.value ?? fullMatch.value)!);

const applyLink = computed(() =>
  isShort.value ? `/application?course=${slug.value}` : `/application?bundle=${slug.value}`
);

const relatedCourses = computed(() => shortCourses.filter((c) => c.slug !== slug.value).slice(0, 6));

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
