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
            <p class="eyebrow text-gold">Our graduates</p>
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
                  alt="BKN Beauty Academy graduation"
                  loading="lazy"
                />
              </div>
              <figcaption class="mt-3 text-[10px] uppercase tracking-wide text-bone/45">
                Graduation · BKN Beauty Academy
              </figcaption>
            </figure>
          </div>

          <div class="grid gap-4">
            <figure
              v-for="grad in graduates"
              :key="grad.name"
              class="rounded-3xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition-colors duration-500 hover:border-white/20 hover:bg-white/[0.07] sm:p-8"
            >
              <p class="font-display text-sm italic text-gold">Graduate</p>
              <blockquote class="mt-4 space-y-3 text-sm leading-relaxed text-bone/75">
                <p v-for="(para, i) in grad.quote" :key="i">{{ para }}</p>
              </blockquote>
              <figcaption class="mt-6 border-t border-white/10 pt-5">
                <h3 class="font-display text-2xl text-bone">{{ grad.name }}</h3>
                <p class="mt-3 flex items-center gap-2 text-[10px] uppercase tracking-wide text-bone/55">
                  <span class="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                  {{ grad.status }}
                </p>
              </figcaption>
            </figure>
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
  {
    name: 'Kelebogile Tsholo',
    status: 'Employed in the beauty industry',
    quote: [
      'My name is Kelebogile Tsholo, from Zeerust but currently staying in Rustenburg, Tlhabane.',
      'Firstly, I would like to thank the institution and all the trainers who played a role in my journey as a beauty student.',
      'The knowledge, skills and experience I gained at Bontle Ka Nthabi Beauty Academy helped me grow and opened doors for me. Today, I am grateful to say that I am employed, and I have also taken a step towards my dream by registering my own beauty business. Although it is not yet operating, I believe that everything happens in its own time.',
      'To the current students, my message is: believe in yourself, take your studies seriously and never give up on your dreams. Success does not happen overnight. Be patient with yourself, work hard and trust the process.',
      'I am still growing, learning and building my future, and I am proud of how far I have come.',
      'Thank you for being part of my journey, Bontle Ka Nthabi. I hope my story inspires someone to believe that it is possible.'
    ]
  },
  {
    name: 'Blessing Tapala',
    status: 'Owner · Blessing Beauty Spa & Wellness',
    quote: [
      'It was in 2012 when I started my journey to become a beautician at Bio Sculpture.',
      'Then five years later I started working in other salons to get more exposure to the beauty industry.',
      'In 2023 I started renting a space so that I could be my own boss, and in 2024 I managed to secure a better space for my business. I registered a company by the name of Blessing Beauty Spa and Wellness, and by doing so I saw an opportunity to extend my scope of work, so I registered with Bontle Ka Nthabi Academy. I attended the courses until I finished them, and later this year, in November 2026, I graduated and received my certificate.',
      'Bontle Ka Nthabi Beauty Academy is a registered school under QCTO, one of the best training institutions — the school is accredited and legit.'
    ]
  }
];

setCustomSeoMeta({
  title: 'Beauty Academy Gallery | Student Work & Achievements | BKN Beauty Academy',
  description:
    'See makeup, nail art, workshop sessions and student achievements at BKN Beauty Academy, plus our graduates now working in the beauty industry.',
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
