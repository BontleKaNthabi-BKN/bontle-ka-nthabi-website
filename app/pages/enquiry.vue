<template>
  <div>
    <!-- Page header -->
    <section class="page-hero">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-20">
        <div>
          <p class="eyebrow">Enquiries</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Ask us<br />
            <span class="italic text-champagne">anything.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          Not sure which course fits, what it costs or when it starts? Send us a note and our team
          will come back to you with clear answers.
        </p>
      </div>
    </section>

    <!-- Form + info -->
    <section class="section pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
      <div class="wrap grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
        <div>
          <p class="eyebrow">Send an enquiry</p>
          <h2 class="display-2 mt-5 mb-8 text-ink dark:text-bone">Start the conversation.</h2>
          <EnquiryForm />
        </div>

        <aside class="lg:pt-2">
          <div class="card p-6 sm:p-8">
            <p class="eyebrow">Why BKN</p>
            <ul class="mt-6 space-y-4 text-sm text-muted dark:text-sand/70">
              <li v-for="point in points" :key="point" class="flex items-start gap-3">
                <span class="mt-0.5 text-champagne" aria-hidden="true">✓</span>
                {{ point }}
              </li>
            </ul>

            <div class="mt-8 border-t border-line pt-6 dark:border-line-dark">
              <p class="text-[10px] uppercase tracking-luxe text-champagne">Prefer to talk?</p>
              <div class="mt-3 space-y-1 text-sm">
                <a href="tel:+27638429997" class="block text-ink transition-colors hover:text-champagne dark:text-bone">+27 63 842 9997</a>
                <a href="tel:+27640586323" class="block text-ink transition-colors hover:text-champagne dark:text-bone">064 058 6323</a>
                <a href="mailto:nthabi@bknbeautyacademy.co.za" class="mt-2 block break-all text-xs lowercase tracking-normal text-muted transition-colors hover:text-champagne dark:text-sand/60">
                  nthabi@bknbeautyacademy.co.za
                </a>
              </div>
            </div>

            <NuxtLink to="/courses" class="link-arrow mt-8">Browse courses first</NuxtLink>
          </div>
        </aside>
      </div>
    </section>

    <!-- FAQ -->
    <section class="border-t border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div>
          <p class="eyebrow">FAQ</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">Common<br />questions.</h2>
        </div>
        <div class="divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
          <details v-for="faq in faqs" :key="faq.q" class="group py-5">
            <summary class="flex cursor-pointer list-none items-baseline justify-between gap-6 text-left">
              <span class="font-display text-xl text-ink dark:text-bone">{{ faq.q }}</span>
              <span class="text-xl text-champagne transition-transform duration-500 group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p class="mt-4 max-w-2xl text-sm leading-relaxed text-muted dark:text-sand/70">{{ faq.a }}</p>
          </details>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import EnquiryForm from '~/components/forms/EnquiryForm.vue';
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const points = [
  'Accredited certificates through collaboration',
  'Trending skills taught over and above the curriculum',
  'Hands-on studio training with real standards',
  'Guidance from enquiry through to enrolment'
];

const faqs = [
  {
    q: 'What courses do you offer?',
    a: 'Short courses in makeup, nail technology, eyelashes, waxing, facials and massage, plus full programmes that combine them.'
  },
  {
    q: 'How long are the programmes?',
    a: 'Short courses are focused skills programmes. Full courses run over 3, 6 or 11 months depending on what you choose.'
  },
  {
    q: 'Are there payment options?',
    a: 'Yes. Registration is R500 for short courses and the 3- and 6-month programmes; it is included in the full course. Flexible payment plans are available — contact us and we will talk through the options.'
  },
  {
    q: 'What are the admission requirements?',
    a: 'Grade 12 or equivalent, a minimum age of 18, a passport photo and proof of residence.'
  }
];

setCustomSeoMeta({
  title: 'Enquire About Beauty Courses | BKN Beauty Academy',
  description:
    'Send an enquiry about beauty courses at BKN Beauty Academy in Rustenburg. Get information about our accredited programmes, dates, fees and admissions.',
  keywords:
    'enquire beauty courses, beauty course information, contact beauty academy, beauty school south africa, beauty course enquiry form',
  ogTitle: 'Enquire About Beauty Courses | BKN Beauty Academy',
  ogDescription: 'Send an enquiry about beauty courses at BKN Beauty Academy in Rustenburg.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-08.jpg',
  twitterTitle: 'Enquire About Beauty Courses | BKN Beauty Academy',
  twitterDescription: 'Send an enquiry about beauty courses at BKN Beauty Academy in Rustenburg.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-08.jpg'
});
</script>
