<template>
  <div>
    <!-- Page header -->
    <section class="page-hero">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-24">
        <div>
          <p class="eyebrow">Programmes · 2027</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Find your<br />
            <span class="italic text-champagne">craft.</span>
          </h1>
        </div>
        <div class="lg:pb-3">
          <p class="lead max-w-md">
            Six disciplines, two ways to study. Take a single short course to sharpen a skill, or
            combine them into a full programme and qualify across the studio.
          </p>
          <div class="mt-7 flex flex-wrap gap-x-8 gap-y-3 text-[10px] uppercase tracking-wide text-taupe dark:text-sand/50">
            <span>Registration from R500</span>
            <span>Uniform required</span>
            <span>Certificates on completion</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Short courses -->
    <section class="section">
      <div class="wrap">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">01 · Short courses</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">One skill at a time.</h2>
          </div>
          <p class="max-w-sm text-sm leading-relaxed text-muted dark:text-sand/70">
            Each short course stands alone — and each one counts as a module toward a full programme.
          </p>
        </div>

        <div class="mt-12 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          <NuxtLink
            v-for="(course, i) in shortCourses"
            :key="course.slug"
            :to="`/courses/${course.slug}`"
            class="group"
          >
            <div class="image-frame aspect-[4/5]">
              <img :src="course.image" :alt="course.name" loading="lazy" />
              <span class="absolute inset-0 bg-gradient-to-t from-espresso/60 via-transparent to-transparent" aria-hidden="true" />
              <span class="absolute left-4 top-4 font-display text-sm italic text-bone/80">
                {{ String(i + 1).padStart(2, '0') }}
              </span>
              <span class="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                <span class="font-display text-2xl text-bone">{{ course.name }}</span>
                <span class="shrink-0 rounded-full bg-espresso/80 px-3 py-1 font-display text-sm font-semibold tracking-wide text-gold shadow-sm backdrop-blur-sm">R{{ formatPrice(course.price) }}</span>
              </span>
            </div>
            <p class="mt-4 text-sm leading-relaxed text-muted dark:text-sand/70">{{ course.blurb }}</p>
            <span class="link-arrow mt-4 inline-flex">View course</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Full programmes -->
    <section class="border-y border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap">
        <div class="flex items-end justify-between gap-6">
          <div>
            <p class="eyebrow">02 · Full programmes</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">Go all the way.</h2>
          </div>
        </div>

        <div class="mt-12 space-y-5">
          <NuxtLink
            v-for="(course, i) in fullCourses"
            :key="course.slug"
            :to="`/courses/${course.slug}`"
            class="group card grid overflow-hidden transition-all duration-700 ease-luxe hover:shadow-lift md:grid-cols-[0.42fr_0.58fr]"
          >
            <div class="image-frame order-2 aspect-[16/10] !rounded-none md:order-1 md:aspect-auto md:min-h-[300px]">
              <img :src="course.image" :alt="course.name" loading="lazy" />
            </div>
            <div class="order-1 flex flex-col justify-center p-6 sm:p-9 md:order-2">
              <div class="flex items-start justify-between gap-4">
                <div>
                  <p class="font-display text-sm italic text-champagne">
                    {{ String(i + 1).padStart(2, '0') }} · {{ course.durationMonths }} months
                  </p>
                  <h3 class="mt-3 font-display text-3xl text-ink dark:text-bone sm:text-4xl">{{ course.name }}</h3>
                </div>
                <p class="hidden text-right sm:block">
                  <span class="block text-[9px] uppercase tracking-luxe text-taupe dark:text-sand/45">Course fee</span>
                  <span class="mt-1 block font-display text-2xl text-ink dark:text-bone">
                    R{{ formatPrice(course.price) }}
                  </span>
                </p>
              </div>

              <p class="mt-4 max-w-lg text-sm leading-relaxed text-muted dark:text-sand/70">{{ course.blurb }}</p>

              <ul class="mt-6 flex flex-wrap gap-2">
                <li
                  v-for="item in course.includes"
                  :key="item"
                  class="rounded-full border border-line bg-white/50 px-3 py-1.5 text-[10px] uppercase tracking-wide text-muted backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-sand/60"
                >
                  {{ item }}
                </li>
              </ul>

              <div class="mt-8 flex items-end justify-between gap-4">
                <p class="sm:hidden">
                  <span class="block text-[9px] uppercase tracking-luxe text-taupe dark:text-sand/45">Course fee</span>
                  <span class="mt-1 block font-display text-2xl text-ink dark:text-bone">
                    R{{ formatPrice(course.price) }}
                  </span>
                </p>
                <span class="link-arrow ml-auto">View course</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Specialized workshops -->
    <section class="section pt-16 pb-14 sm:pt-20 sm:pb-16 lg:pt-24 lg:pb-20">
      <div class="wrap grid items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
        <div class="relative">
          <div class="image-frame aspect-[4/3]">
            <img
              src="/images/gallery/workshop-sessions/workshop-sessions-01.webp"
              alt="Specialized workshop session at BKN Beauty Academy"
              loading="lazy"
            />
          </div>
          <p class="mt-4 text-[10px] uppercase tracking-wide text-taupe dark:text-sand/45">
            Workshop sessions · BKN studio
          </p>
        </div>

        <div>
          <p class="eyebrow">03 · Specialized workshops</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">
            Sharpen a<br />
            <span class="italic text-champagne">specialist skill.</span>
          </h2>
          <p class="body-copy mt-6">
            Beyond the six core disciplines, the academy runs specialized workshops for students and
            working professionals who want to add a technique, refresh a skill or train in a seasonal
            trend.
          </p>
          <ul class="mt-6 grid gap-3 text-sm text-muted dark:text-sand/70 sm:grid-cols-2">
            <li class="flex items-start gap-3">
              <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
              Advanced and trend-led techniques
            </li>
            <li class="flex items-start gap-3">
              <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
              Small-group, hands-on sessions
            </li>
            <li class="flex items-start gap-3">
              <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
              Open to students and professionals
            </li>
            <li class="flex items-start gap-3">
              <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
              Dates announced through the academy
            </li>
          </ul>
          <p class="mt-6 text-sm leading-relaxed text-muted dark:text-sand/70">
            For the current workshop calendar and fees, call
            <a href="tel:+27638429997" class="link-line">+27 63 842 9997</a> or email
            <a href="mailto:nthabi@bknbeautyacademy.co.za" class="link-line break-all">nthabi@bknbeautyacademy.co.za</a>.
          </p>
        </div>
      </div>
    </section>

    <!-- Accreditation -->
    <section class="section pt-6 pb-20 sm:pt-8 sm:pb-24 lg:pt-10 lg:pb-28">
      <div class="wrap-narrow text-center">
        <p class="eyebrow justify-center">04 · Accreditation</p>
        <h2 class="display-2 mt-6 text-ink dark:text-bone">
          Quality training,<br />
          <span class="italic text-champagne">recognised standards.</span>
        </h2>
        <p class="lead mx-auto mt-6 max-w-2xl">
          Our certificates are awarded through collaboration with recognised institutions, with
          trending skills taught over and above the core curriculum.
        </p>
        <div class="mt-9 flex flex-wrap justify-center gap-3">
          <span
            v-for="badge in badges"
            :key="badge"
            class="rounded-full border border-line bg-white/50 px-4 py-2 text-[10px] uppercase tracking-wide text-muted backdrop-blur-sm dark:border-white/10 dark:bg-white/5 dark:text-sand/60"
          >
            {{ badge }}
          </span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import { shortCourses, fullCourses } from '~/data/courses';

const badges = [
  'Industry recognised',
  'Certificate on completion',
  'Trending skills',
  'Hands-on training'
];

setCustomSeoMeta({
  title: 'Beauty Courses in Rustenburg | Short & Full Courses | BKN Beauty Academy',
  description:
    'Short courses in Makeup, Nail Technology, Eyelashes, Waxing, Facials and Massage, plus 3-month, 6-month and full programmes and specialized workshops. Build the course you want and apply today.',
  keywords:
    'beauty courses south africa, makeup course, nail technology course, eyelash course, waxing course, facial course, massage course, full beauty course, short beauty courses, specialized workshops, beauty workshops, rustenburg beauty school',
  ogTitle: 'Beauty Courses in Rustenburg | BKN Beauty Academy',
  ogDescription:
    'Short courses and full programmes in makeup, nails, eyelashes, waxing, facials and massage, plus specialized workshops.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg',
  twitterTitle: 'Beauty Courses in Rustenburg | BKN Beauty Academy',
  twitterDescription: 'Short courses, full programmes and specialized workshops in makeup, nails, eyelashes, waxing, facials and massage.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-01.jpg'
});
</script>
