<template>
  <div>
    <!-- Page header -->
    <section class="border-b border-line dark:border-line-dark">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-24">
        <div>
          <p class="eyebrow">Admissions</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Your place<br />
            <span class="italic text-champagne">starts here.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          Everything you need to apply — the requirements, the steps, the dates and the people
          who will guide you from enquiry to enrolment.
        </p>
      </div>
    </section>

    <!-- Requirements & process -->
    <section class="section">
      <div class="wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <p class="eyebrow">01 · Requirements</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">What you'll need.</h2>
          <ul class="mt-8 divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
            <li v-for="req in requirements" :key="req.title" class="flex gap-5 py-5">
              <span class="font-display text-sm italic text-champagne">✓</span>
              <div>
                <h3 class="font-display text-lg text-ink dark:text-bone">{{ req.title }}</h3>
                <p class="mt-1 text-sm leading-relaxed text-muted dark:text-sand/70">{{ req.body }}</p>
              </div>
            </li>
          </ul>
        </div>

        <div>
          <p class="eyebrow">02 · The process</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">Four simple steps.</h2>
          <ol class="mt-8 space-y-4">
            <li v-for="(step, i) in steps" :key="step.title" class="flex gap-5 border border-line p-5 dark:border-line-dark">
              <span class="font-display text-2xl italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</span>
              <div>
                <h3 class="font-display text-lg text-ink dark:text-bone">{{ step.title }}</h3>
                <p class="mt-1 text-sm leading-relaxed text-muted dark:text-sand/70">{{ step.body }}</p>
              </div>
            </li>
          </ol>
          <NuxtLink to="/application" class="btn-dark mt-7">Start your application</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Intake timeline -->
    <section class="border-y border-line bg-ink py-20 text-bone dark:border-line-dark dark:bg-cocoa sm:py-24">
      <div class="wrap">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow text-gold">03 · Intake calendar</p>
            <h2 class="display-2 mt-5 text-bone">The year ahead.</h2>
          </div>
          <p class="max-w-sm text-sm leading-relaxed text-bone/55">
            Dates are indicative. Our team will confirm your specific intake when you apply.
          </p>
        </div>

        <div class="mt-12 divide-y divide-white/10 border-t border-white/10">
          <div v-for="item in timeline" :key="item.title" class="grid gap-3 py-6 sm:grid-cols-[0.25fr_0.35fr_0.4fr] sm:items-baseline">
            <p class="font-display text-sm italic text-gold">{{ item.date }}</p>
            <h3 class="font-display text-xl text-bone">{{ item.title }}</h3>
            <p class="text-sm leading-relaxed text-bone/55">{{ item.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Fees & support -->
    <section class="section">
      <div class="wrap">
        <div class="max-w-xl">
          <p class="eyebrow">04 · Fees &amp; support</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">Making it possible.</h2>
        </div>

        <div class="mt-12 grid gap-5 md:grid-cols-3">
          <div v-for="(item, i) in support" :key="item.title" class="border border-line bg-porcelain p-7 dark:border-line-dark dark:bg-cocoa/60 sm:p-8">
            <p class="font-display text-sm italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</p>
            <h3 class="mt-4 font-display text-2xl text-ink dark:text-bone">{{ item.title }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">{{ item.body }}</p>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-start gap-5 border border-line p-6 dark:border-line-dark sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h3 class="font-display text-2xl text-ink dark:text-bone">Not sure where to start?</h3>
            <p class="mt-2 text-sm text-muted dark:text-sand/70">
              Send an enquiry and we'll help you choose the right course and payment plan.
            </p>
          </div>
          <NuxtLink to="/enquiry" class="btn-outline shrink-0">Ask a question</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const requirements = [
  { title: 'Grade 12 or equivalent', body: 'Must have completed Grade 12 or an equivalent qualification.' },
  { title: 'Age 18 and above', body: 'Applicants must be at least 18 years old.' },
  { title: 'Passport photograph', body: 'A recent passport-sized photograph is required.' },
  { title: 'Proof of residence', body: 'A valid proof of residence document.' }
];

const steps = [
  { title: 'Online application', body: 'Complete the application form and tell us which course you want.' },
  { title: 'Submit documents', body: 'Upload your ID, photograph, proof of residence and any supporting documents.' },
  { title: 'Interview', body: 'Meet our admissions team so we can place you on the right programme.' },
  { title: 'Acceptance', body: 'Receive your acceptance and enrolment details, then join the studio.' }
];

const timeline = [
  { date: 'January', title: 'Applications open', body: 'Applications for the next intake open at the start of the year.' },
  { date: '31 March', title: 'Application deadline', body: 'Deadline for all application materials.' },
  { date: 'April', title: 'Interview period', body: 'Admissions interviews are conducted through the month.' },
  { date: 'May', title: 'Acceptance letters', body: 'Acceptance letters are sent to admitted students.' },
  { date: 'July', title: 'Orientation', body: 'New-student orientation and registration before classes begin.' }
];

const support = [
  { title: 'Registration', body: 'A R500 registration fee secures your place. Course fees are confirmed on application.' },
  { title: 'Payment plans', body: 'Flexible options are available to make your training affordable. Talk to us about a plan.' },
  { title: 'Uniform', body: 'A uniform is required for studio work and is included in full-course fees.' }
];

setCustomSeoMeta({
  title: 'Admissions to Beauty Academy | Requirements & Process | BKN Beauty Academy',
  description:
    'Learn about admissions requirements and the application process at BKN Beauty Academy in Rustenburg. Find out how to apply for our accredited beauty courses.',
  keywords:
    'beauty academy admissions, admission requirements, application process, beauty courses south africa, how to apply beauty school, admission timeline',
  ogTitle: 'Admissions to Beauty Academy | Requirements & Process | BKN Beauty Academy',
  ogDescription: 'Admissions requirements and the application process at BKN Beauty Academy in Rustenburg.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-04.jpg',
  twitterTitle: 'Admissions | BKN Beauty Academy',
  twitterDescription: 'Admissions requirements and the application process at BKN Beauty Academy.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-04.jpg'
});
</script>
