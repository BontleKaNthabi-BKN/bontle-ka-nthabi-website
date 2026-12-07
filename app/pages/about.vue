<template>
  <div>
    <!-- Page header -->
    <section class="page-hero">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-24">
        <div>
          <p class="eyebrow">Our story · Rustenburg</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Built on<br />
            <span class="italic text-champagne">belief.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          Bontle Ka Nthabi Beauty Academy is not just a school. It is a dream born from struggle,
          faith and a mother's love — and a place where skill becomes dignity.
        </p>
      </div>
    </section>

    <!-- About our company -->
    <section class="section pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
      <div class="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p class="eyebrow">About our company</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">
            More than a course.<br />
            <span class="italic text-champagne">A way forward.</span>
          </h2>
        </div>
        <div class="lg:pt-4">
          <p class="body-copy text-base sm:text-lg">
            Bontle Ka Nthabi Beauty Academy was born from struggle, faith and a mother's love.
            What began with one vision — to give young people in Rustenburg a skill, a certificate
            and a future — has grown into a respected academy where discipline, entrepreneurship
            and self-love are taught alongside technique.
          </p>
          <p class="body-copy mt-5">
            Every student learns by doing: real tools, real clients and real standards. Whether you
            take one short course or the complete programme, you leave ready to work — and ready to
            build something of your own.
          </p>
        </div>
      </div>
    </section>

    <!-- Mission -->
    <section class="border-y border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap">
        <div class="max-w-xl">
          <p class="eyebrow">Mission &amp; values</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">What we stand for.</h2>
        </div>

        <div class="card mt-12 grid gap-px overflow-hidden bg-line dark:bg-line-dark sm:grid-cols-3">
          <div v-for="(value, i) in values" :key="value.title" class="bg-white/70 p-7 dark:bg-white/[0.04] sm:p-9">
            <p class="font-display text-sm italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</p>
            <h3 class="mt-4 font-display text-2xl text-ink dark:text-bone">{{ value.title }}</h3>
            <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">{{ value.body }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Faculty -->
    <section class="section pt-16 pb-16 sm:pt-20 sm:pb-20 lg:pt-24 lg:pb-24">
      <div class="wrap">
        <div class="max-w-xl">
          <p class="eyebrow">Staff &amp; faculty</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">The hands that teach.</h2>
        </div>

        <div class="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <figure v-for="member in faculty" :key="member.name" class="group">
            <div class="image-frame aspect-[3/4]">
              <img v-if="member.image" :src="member.image" :alt="`${member.name}, ${member.role}`" loading="lazy" />
              <div v-else class="flex h-full items-center justify-center bg-blush dark:bg-cocoa">
                <span class="font-display text-5xl italic text-espresso/50 dark:text-gold/60">{{ member.initials }}</span>
              </div>
            </div>
            <figcaption class="mt-4">
              <h3 class="font-display text-xl text-ink dark:text-bone">{{ member.name }}</h3>
              <p class="mt-1 text-[10px] uppercase tracking-luxe text-champagne">{{ member.role }}</p>
              <p class="mt-1 text-sm text-muted dark:text-sand/60">{{ member.field }}</p>
            </figcaption>
          </figure>
        </div>

        <div class="card mt-12 grid gap-6 p-6 sm:p-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
          <div>
            <p class="eyebrow">Faculty qualifications</p>
            <h3 class="mt-3 font-display text-2xl text-ink dark:text-bone">Trained to teach.</h3>
          </div>
          <div>
            <p class="text-sm leading-relaxed text-muted dark:text-sand/70">
              Our faculty are practising beauty professionals and academy trainers. Individual
              qualification certificates are available from the academy on request.
            </p>
            <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">
              To reach any member of staff, call
              <a href="tel:+27638429997" class="link-line">+27 63 842 9997</a> or email
              <a href="mailto:nthabi@bknbeautyacademy.co.za" class="link-line break-all">nthabi@bknbeautyacademy.co.za</a>.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Closing -->
    <section class="border-t border-white/50 py-20 dark:border-white/10 sm:py-24">
      <div class="wrap-narrow text-center">
        <p class="font-display text-3xl leading-snug text-ink dark:text-bone sm:text-4xl">
          "Beauty is more than make-up.<br />
          <span class="italic text-champagne">It is a future you can hold.</span>"
        </p>
        <p class="mt-8 text-[10px] uppercase tracking-luxe text-taupe dark:text-sand/45">
          This is not the end. This is only the beginning.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const values = [
  {
    title: 'Quality education',
    body: 'Accredited training that prepares students for real careers in the beauty industry.'
  },
  {
    title: 'Student focus',
    body: 'Flexible schedules, personal attention and a studio where every student is seen.'
  },
  {
    title: 'Innovation',
    body: 'A curriculum kept current with the trends, tools and techniques clients ask for.'
  }
];

const faculty = [
  {
    name: 'Nthabiseng Seerane',
    role: 'Director & CEO',
    field: 'Founder & facilitator',
    image: '/images/team/nthabiseng-seerane-ceo.webp',
    initials: 'NS'
  },
  {
    name: 'Koketso Berries',
    role: 'Makeup Artistry',
    field: 'Makeup artist & trainer',
    image: '/images/team/koketso-berries-makeup.webp',
    initials: 'KB'
  },
  {
    name: 'Shudufhadzo Rothodi',
    role: 'Nail Technology',
    field: 'Nail technician & trainer',
    image: '/images/team/shudufhadzo-rothodi-nail.webp',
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

setCustomSeoMeta({
  title: 'About BKN Beauty Academy | Accredited Beauty School in Rustenburg',
  description:
    'Learn about BKN Beauty Academy, a leading beauty school in Rustenburg, South Africa. Discover our founder, mission, values, staff qualifications and commitment to quality education.',
  keywords:
    'about beauty academy, beauty school south africa, accredited beauty courses, beauty education, beauty training, beauty staff, staff qualifications, rustenburg',
  ogTitle: 'About BKN Beauty Academy | Accredited Beauty School in Rustenburg',
  ogDescription: 'Our founder, mission and commitment to quality beauty education in Rustenburg.',
  ogImage: '/images/team/nthabiseng-seerane-ceo.jpg',
  twitterTitle: 'About BKN Beauty Academy | Accredited Beauty School in Rustenburg',
  twitterDescription: 'Our founder, mission and commitment to quality beauty education in Rustenburg.',
  twitterImage: '/images/gallery/makeup-artistry/makeup-artistry-02.jpg'
});
</script>
