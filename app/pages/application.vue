<template>
  <div>
    <!-- Page header -->
    <section class="border-b border-line dark:border-line-dark">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-20">
        <div>
          <p class="eyebrow">Applications · 2027</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Begin your<br />
            <span class="italic text-champagne">application.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          Take the first step toward a career in beauty. Complete the form below and our admissions
          team will guide you through the rest.
        </p>
      </div>
    </section>

    <!-- Form -->
    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
        <div>
          <StudentApplicationForm />
        </div>

        <aside class="lg:pt-2">
          <div class="border border-line bg-porcelain p-6 dark:border-line-dark dark:bg-cocoa/60 sm:p-8">
            <p class="eyebrow">What happens next</p>
            <ol class="mt-6 space-y-4 text-sm text-muted dark:text-sand/70">
              <li v-for="(step, i) in steps" :key="step.title" class="flex gap-4">
                <span class="font-display text-sm italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</span>
                <div>
                  <p class="font-medium text-ink dark:text-bone">{{ step.title }}</p>
                  <p class="mt-1 leading-relaxed">{{ step.body }}</p>
                </div>
              </li>
            </ol>

            <div class="mt-8 border-t border-line pt-6 dark:border-line-dark">
              <p class="text-[10px] uppercase tracking-luxe text-champagne">Need help?</p>
              <div class="mt-3 space-y-1 text-sm">
                <a href="tel:+27638429997" class="block text-ink transition-colors hover:text-champagne dark:text-bone">+27 63 842 9997</a>
                <a href="tel:+27640586323" class="block text-ink transition-colors hover:text-champagne dark:text-bone">064 058 6323</a>
              </div>
            </div>
          </div>

          <div class="mt-5 border border-line p-6 dark:border-line-dark">
            <p class="eyebrow">Before you apply</p>
            <p class="mt-4 text-sm leading-relaxed text-muted dark:text-sand/70">
              Have your ID, a passport photograph and proof of residence ready to upload. You must
              be 18 or older and have completed Grade 12 or equivalent.
            </p>
            <NuxtLink to="/admissions" class="link-arrow mt-5">Admissions requirements</NuxtLink>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import StudentApplicationForm from '~/components/forms/StudentApplicationForm.vue';
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const steps = [
  { title: 'We receive your form', body: 'Our admissions team reviews your application and documents.' },
  { title: 'We contact you', body: 'We confirm your course choice and arrange an interview.' },
  { title: 'You are accepted', body: 'You receive acceptance and enrolment details.' },
  { title: 'You join the studio', body: 'Registration, uniform and orientation before classes begin.' }
];

setCustomSeoMeta({
  title: 'Apply to Beauty Academy | Student Application Form | BKN Beauty Academy',
  description:
    'Apply for accredited beauty courses at BKN Beauty Academy in Rustenburg. Start your career in the beauty industry with our hands-on training programmes.',
  keywords:
    'apply beauty academy, beauty course application, student application form, beauty school south africa, accredited beauty courses application',
  ogTitle: 'Apply to Beauty Academy | BKN Beauty Academy',
  ogDescription: 'Apply for accredited beauty courses at BKN Beauty Academy in Rustenburg.',
  ogImage: '/images/gallery/student-work-showcase/student-work-showcase-06.jpg',
  twitterTitle: 'Apply to Beauty Academy | BKN Beauty Academy',
  twitterDescription: 'Apply for accredited beauty courses at BKN Beauty Academy in Rustenburg.',
  twitterImage: '/images/gallery/makeup-artistry/makeup-artistry-09.jpg'
});
</script>
