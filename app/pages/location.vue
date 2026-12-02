<template>
  <div>
    <!-- Page header -->
    <section class="border-b border-line dark:border-line-dark">
      <div class="wrap grid gap-10 py-16 lg:grid-cols-[1fr_0.85fr] lg:items-end lg:py-24">
        <div>
          <p class="eyebrow">Visit · Rustenburg</p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Find the<br />
            <span class="italic text-champagne">academy.</span>
          </h1>
        </div>
        <p class="lead max-w-md lg:pb-3">
          We're on Kerk Street in the Rustenburg CBD — easy to reach from across the Bojanala
          region, with parking and public transport nearby.
        </p>
      </div>
    </section>

    <!-- Info + map -->
    <section class="section">
      <div class="wrap grid gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p class="eyebrow">The campus</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">121 Kerk Street.</h2>

          <dl class="mt-9 divide-y divide-line border-y border-line dark:divide-line-dark dark:border-line-dark">
            <div class="flex gap-5 py-5">
              <dt class="w-24 shrink-0 text-[10px] uppercase tracking-luxe text-champagne">Address</dt>
              <dd class="text-sm leading-relaxed text-ink dark:text-bone">
                BKN Beauty Academy<br />
                121 Kerk Street<br />
                Rustenburg, 2999<br />
                North West, South Africa
              </dd>
            </div>
            <div class="flex gap-5 py-5">
              <dt class="w-24 shrink-0 text-[10px] uppercase tracking-luxe text-champagne">Phone</dt>
              <dd class="space-y-1 text-sm text-ink dark:text-bone">
                <a href="tel:+27638429997" class="block transition-colors hover:text-champagne">+27 63 842 9997</a>
                <a href="tel:+27640586323" class="block transition-colors hover:text-champagne">064 058 6323</a>
              </dd>
            </div>
            <div class="flex gap-5 py-5">
              <dt class="w-24 shrink-0 text-[10px] uppercase tracking-luxe text-champagne">Directions</dt>
              <dd class="text-sm leading-relaxed text-muted dark:text-sand/70">
                Head for the Rustenburg CBD and Kerk Street. The academy is in the central business
                district, close to the main taxi rank and shops.
              </dd>
            </div>
            <div class="flex gap-5 py-5">
              <dt class="w-24 shrink-0 text-[10px] uppercase tracking-luxe text-champagne">Transport</dt>
              <dd class="text-sm leading-relaxed text-muted dark:text-sand/70">
                Taxis and buses serve the CBD from across Rustenburg and the surrounding areas.
              </dd>
            </div>
            <div class="flex gap-5 py-5">
              <dt class="w-24 shrink-0 text-[10px] uppercase tracking-luxe text-champagne">Parking</dt>
              <dd class="text-sm leading-relaxed text-muted dark:text-sand/70">
                Street parking is available around the academy. Please plan a few extra minutes
                for busy periods.
              </dd>
            </div>
          </dl>

          <NuxtLink to="/contact" class="btn-dark mt-8">Contact the academy</NuxtLink>
        </div>

        <div>
          <div class="overflow-hidden border border-line dark:border-line-dark">
            <iframe
              src="https://maps.google.com/maps?q=121%20Kerk%20St%2C%20Rustenburg%2C%202999%2C%20South%20Africa&t=&z=15&ie=UTF8&iwloc=&output=embed"
              width="100%"
              height="460"
              style="border: 0"
              allowfullscreen
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              title="BKN Beauty Academy location map — 121 Kerk Street, Rustenburg"
            ></iframe>
          </div>
          <a
            href="https://www.google.com/maps/dir/?api=1&destination=121+Kerk+St+Rustenburg+2999+South+Africa"
            target="_blank"
            rel="noopener noreferrer"
            class="link-arrow mt-6"
          >
            Open in Google Maps
          </a>
        </div>
      </div>
    </section>

    <!-- The city -->
    <section class="border-y border-line bg-porcelain/60 py-20 dark:border-line-dark dark:bg-cocoa/40 sm:py-24">
      <div class="wrap grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div>
          <p class="eyebrow">The city</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">Rustenburg,<br />North West.</h2>
        </div>
        <div>
          <p class="body-copy">
            Rustenburg sits at the foot of the Magaliesberg in the North West province, at the heart
            of the Bojanala platinum region. It is a young, busy city with a growing beauty and
            personal-care economy — and a strong appetite for skilled, professional practitioners.
          </p>
          <p class="body-copy mt-4">
            Our central location makes the academy accessible to students from across the city and
            the wider region, whether you are starting out or adding a qualification to your name.
          </p>
        </div>
      </div>
    </section>

    <!-- Areas served -->
    <section class="section">
      <div class="wrap">
        <div class="max-w-xl">
          <p class="eyebrow">Areas we serve</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">Near and far.</h2>
        </div>
        <div class="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-line bg-line dark:border-line-dark dark:bg-line-dark sm:grid-cols-4">
          <div v-for="area in areas" :key="area" class="bg-bone p-5 dark:bg-espresso">
            <p class="font-display text-lg text-ink dark:text-bone">{{ area }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';

const areas = [
  'Rustenburg CBD',
  'Tlhabane',
  'Phokeng',
  'Bafokeng',
  'Mogwase',
  'Marikana',
  'Kgetlengrivier',
  'Bojanala region'
];

setCustomSeoMeta({
  title: 'Beauty Academy Location | Rustenburg, North West | BKN Beauty Academy',
  description:
    'Find BKN Beauty Academy at 121 Kerk Street, Rustenburg, North West. Visit our campus for accredited beauty courses and training.',
  keywords:
    'beauty academy location, rustenburg beauty school, north west beauty courses, beauty academy bojanala, beauty school location',
  ogTitle: 'Beauty Academy Location | Rustenburg | BKN Beauty Academy',
  ogDescription: 'Find BKN Beauty Academy at 121 Kerk Street, Rustenburg, North West.',
  ogImage: '/images/gallery/student-work-showcase/student-work-showcase-04.jpg',
  twitterTitle: 'Beauty Academy Location | BKN Beauty Academy',
  twitterDescription: 'Find BKN Beauty Academy at 121 Kerk Street, Rustenburg, North West.',
  twitterImage: '/images/gallery/workshop-sessions/workshop-sessions-01.jpg'
});
</script>
