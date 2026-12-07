<template>
  <div>
    <!-- Page header -->
    <section class="page-hero">
      <div class="wrap py-16 sm:py-20 lg:py-24">
        <div class="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end">
          <div>
            <p class="eyebrow">Portfolio · Student work</p>
            <h1 class="display-1 mt-7 text-ink dark:text-bone">
              The work<br />
              <span class="italic text-champagne">speaks.</span>
            </h1>
          </div>
          <p class="lead max-w-md lg:pb-3">
            Make-up looks, nail art, workshops and the milestones that mark a student's journey
            from first attempt to finished professional.
          </p>
        </div>
      </div>
    </section>

    <!-- Categories -->
    <section class="section pt-6 pb-16 sm:pt-10 sm:pb-20 lg:pb-24">
      <div class="wrap">
        <CategoryGallery
          v-for="(category, i) in galleryCategories"
          :key="category.slug"
          :title="category.title"
          :description="category.description"
          :images="category.images"
          :index="i"
        />
      </div>
    </section>

    <!-- Graduates -->
    <section class="band-ink border-t border-white/10 py-20 sm:py-24">
      <div class="wrap">
        <div class="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <p class="eyebrow text-gold">2025 graduates</p>
            <h2 class="display-2 mt-6 text-bone">
              Out into<br />
              <span class="italic text-gold">the industry.</span>
            </h2>
            <p class="mt-6 max-w-sm text-sm leading-relaxed text-bone/55">
              Celebrating another cohort of qualified beauty professionals — now working, earning
              and building their own names.
            </p>

            <figure class="mt-8 max-w-xs">
              <div class="image-frame aspect-[4/5] ring-1 ring-white/15">
                <img
                  src="/images/gallery/student-achievements/student-achievements-01.webp"
                  alt="BKN Beauty Academy 2025 graduation"
                  loading="lazy"
                />
              </div>
              <figcaption class="mt-3 text-[10px] uppercase tracking-wide text-bone/45">
                2025 graduation · BKN Beauty Academy
              </figcaption>
            </figure>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div
              v-for="grad in graduates"
              :key="grad.name"
              class="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition-colors duration-500 hover:border-white/20 hover:bg-white/[0.07] sm:p-8"
            >
              <p class="font-display text-sm italic text-gold">Graduate</p>
              <h3 class="mt-3 font-display text-2xl text-bone">{{ grad.name }}</h3>
              <p class="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-wide text-bone/55">
                <span class="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                {{ grad.status }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import CategoryGallery from '~/components/ui/CategoryGallery.vue';
import { galleryCategories } from '~/data/galleryCategories';

const graduates = [
  { name: 'Kelebogile Tsholo', status: 'Employed in the beauty industry' },
  { name: 'Blessing Tapala', status: 'Employed in the beauty industry' }
];

setCustomSeoMeta({
  title: 'Beauty Academy Gallery | Student Work & Achievements | BKN Beauty Academy',
  description:
    'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy, plus our 2025 graduates now working in the beauty industry.',
  keywords:
    'beauty academy gallery, student work, nail art designs, makeup artistry, workshop sessions, beauty course results, student achievements',
  ogTitle: 'Beauty Academy Gallery | BKN Beauty Academy',
  ogDescription: 'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy.',
  ogImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg',
  twitterTitle: 'Beauty Academy Gallery | BKN Beauty Academy',
  twitterDescription: 'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy.',
  twitterImage: '/images/gallery/nail-technology/nail-technology-01.jpg'
});
</script>
