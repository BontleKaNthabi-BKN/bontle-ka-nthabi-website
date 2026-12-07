<template>
  <div>
    <!-- Page header -->
    <section class="page-hero">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-24">
        <div>
          <p class="eyebrow">Contact · Rustenburg</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Let's talk<br />
            <span class="italic text-champagne">beauty.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          Questions about a course, dates or fees? Send us a message, call the studio, or simply
          come and visit us at 121 Kerk Street.
        </p>
      </div>
    </section>

    <!-- Details + form -->
    <section class="section pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
      <div class="wrap grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p class="eyebrow">Get in touch</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">We're here to help.</h2>

          <dl class="mt-9 divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
            <div class="py-5">
              <dt class="text-[10px] uppercase tracking-luxe text-champagne">Call</dt>
              <dd class="mt-2 space-y-1 text-lg text-ink dark:text-bone">
                <a href="tel:+27638429997" class="block transition-colors hover:text-champagne">+27 63 842 9997</a>
                <a href="tel:+27640586323" class="block transition-colors hover:text-champagne">064 058 6323</a>
              </dd>
            </div>
            <div class="py-5">
              <dt class="text-[10px] uppercase tracking-luxe text-champagne">Email</dt>
              <dd class="mt-2">
                <a href="mailto:nthabi@bknbeautyacademy.co.za" class="break-all text-lg text-ink transition-colors hover:text-champagne dark:text-bone">
                  nthabi@bknbeautyacademy.co.za
                </a>
              </dd>
            </div>
            <div class="py-5">
              <dt class="text-[10px] uppercase tracking-luxe text-champagne">Visit</dt>
              <dd class="mt-2 text-lg leading-relaxed text-ink dark:text-bone">
                121 Kerk Street<br />
                Rustenburg, 2999<br />
                North West, South Africa
              </dd>
            </div>
            <div class="py-5">
              <dt class="text-[10px] uppercase tracking-luxe text-champagne">Studio hours</dt>
              <dd class="mt-2 text-sm leading-relaxed text-muted dark:text-sand/70">
                Monday – Friday · 09:00 – 17:00<br />
                Saturday · By appointment<br />
                Sunday · Closed
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <p class="eyebrow">Send a message</p>
          <h2 class="display-2 mt-5 mb-8 text-ink dark:text-bone">Tell us what you need.</h2>
          <ContactForm />
        </div>
      </div>
    </section>

    <!-- Map -->
    <section class="border-t border-line dark:border-line-dark">
      <div class="wrap py-16 sm:py-20">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">Find us</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">In the heart of town.</h2>
          </div>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=121+Kerk+St+Rustenburg+2999+South+Africa"
            target="_blank"
            rel="noopener noreferrer"
            class="link-arrow shrink-0"
          >
            Get directions
          </a>
        </div>

        <div class="card mt-10 overflow-hidden">
          <iframe
            src="https://maps.google.com/maps?q=121%20Kerk%20St%2C%20Rustenburg%2C%202999%2C%20South%20Africa&t=&z=15&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="420"
            style="border: 0"
            allowfullscreen
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="BKN Beauty Academy location map — 121 Kerk Street, Rustenburg"
          ></iframe>
        </div>
      </div>
    </section>

    <!-- FAQ -->
    <section class="border-t border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap grid gap-12 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20">
        <div>
          <p class="eyebrow">Good to know</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">Questions,<br />answered.</h2>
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
import ContactForm from '~/components/forms/ContactForm.vue';
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const faqs = [
  {
    q: 'How do I apply for a course?',
    a: 'Apply online through the application form, or visit the academy during business hours to speak with our admissions team.'
  },
  {
    q: 'What are the admission requirements?',
    a: 'You need Grade 12 or an equivalent, to be 18 or older, and to provide a passport photo and proof of residence.'
  },
  {
    q: 'Are there payment options?',
    a: 'Yes. Registration is R500 for short courses and the 3- and 6-month programmes; it is included in the full course. Flexible payment plans are available — contact us to talk through the options for your course.'
  },
  {
    q: 'How long are the programmes?',
    a: 'Short courses are focused skills programmes, while full courses run over 3, 6 or 11 months depending on the programme you choose.'
  }
];

setCustomSeoMeta({
  title: 'Contact BKN Beauty Academy | Beauty School in Rustenburg',
  description:
    'Contact BKN Beauty Academy in Rustenburg, North West. Reach out for enquiries about our accredited beauty courses, admissions and career opportunities.',
  keywords:
    'contact beauty academy, beauty school south africa, beauty course inquiries, beauty academy contact, rustenburg beauty school',
  ogTitle: 'Contact BKN Beauty Academy | Beauty School in Rustenburg',
  ogDescription: 'Contact BKN Beauty Academy for accredited beauty courses in Rustenburg.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-06.jpg',
  twitterTitle: 'Contact BKN Beauty Academy | Beauty School in Rustenburg',
  twitterDescription: 'Contact BKN Beauty Academy for accredited beauty courses in Rustenburg.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-06.jpg'
});
</script>
