<template>
  <div class="overflow-hidden">
    <!-- Hero -->
    <section class="relative">
      <div class="wrap grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16 lg:py-24">
        <div class="animate-rise">
          <p class="eyebrow">
            <span class="h-px w-8 bg-champagne" aria-hidden="true" />
            Rustenburg · Beauty education
          </p>
          <h1 class="display-1 mt-7 text-ink dark:text-bone">
            Crafting<br />
            careers in
            <span class="relative inline-block italic text-champagne">
              beauty
              <svg class="absolute -bottom-3 left-0 h-3 w-full text-champagne/50" viewBox="0 0 200 12" fill="none" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 9C48 3 108 2 198 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
              </svg>
            </span>
            .
          </h1>
          <p class="lead mt-8 max-w-xl">
            An accredited beauty academy in the heart of Rustenburg, training make-up artists,
            nail technicians and skin therapists to build real skills, real confidence and real careers.
          </p>

          <dl class="card mt-12 grid max-w-lg grid-cols-3 gap-4 p-5">
            <div>
              <dt class="text-[9px] uppercase tracking-luxe text-taupe dark:text-sand/45">Disciplines</dt>
              <dd class="mt-2 font-display text-2xl font-semibold text-ink dark:text-bone">06</dd>
            </div>
            <div>
              <dt class="text-[9px] uppercase tracking-luxe text-taupe dark:text-sand/45">Training</dt>
              <dd class="mt-2 font-display text-2xl font-semibold text-ink dark:text-bone">Hands-on</dd>
            </div>
            <div>
              <dt class="text-[9px] uppercase tracking-luxe text-taupe dark:text-sand/45">Certificates</dt>
              <dd class="mt-2 font-display text-2xl font-semibold text-ink dark:text-bone">Accredited</dd>
            </div>
          </dl>
        </div>

        <!-- Portrait composition -->
        <div class="relative mx-auto w-full max-w-md lg:max-w-none">
          <div class="absolute -left-6 top-10 hidden h-24 w-px bg-champagne/60 sm:block" aria-hidden="true" />
          <p class="absolute -left-14 top-10 hidden text-[9px] uppercase tracking-luxe text-taupe [writing-mode:vertical-rl] dark:text-sand/40 sm:block">
            Directed by Nthabiseng J. Seerane
          </p>

          <div class="pointer-events-none absolute left-1/2 top-1/2 h-[95%] w-[95%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[conic-gradient(from_120deg_at_50%_50%,#D4AF37,#2F7A5A,#1F5C42,#D4AF37)] opacity-40 blur-3xl" aria-hidden="true" />

          <div class="arch image-frame relative z-10 aspect-[4/5] w-[78%] ring-1 ring-white/60 dark:ring-white/10" style="box-shadow: 0 50px 110px -46px rgba(45, 122, 85, 0.5), 0 30px 70px -40px rgba(212, 175, 55, 0.45), inset 0 1px 0 rgba(255,255,255,0.6);">
            <img
              src="/images/team/nthabiseng-seerane-ceo.webp"
              alt="Nthabiseng Seerane, Director and CEO of BKN Beauty Academy"
              class="object-top"
              fetchpriority="high"
            />
          </div>

          <div class="absolute -bottom-8 right-0 z-20 w-[46%] overflow-hidden rounded-[1.75rem] border-[5px] border-white/85 shadow-lift dark:border-[#1B3A2B]">
            <div class="image-frame aspect-[3/4]">
              <img
                src="/images/gallery/makeup-artistry/makeup-artistry-03.webp"
                alt="Makeup artistry by a BKN student"
                loading="lazy"
              />
            </div>
          </div>

          <div class="absolute -right-2 top-8 z-20 hidden rounded-2xl bg-[linear-gradient(135deg,#1B3A2B,#2D6B4F)] px-4 py-3 text-white shadow-gloss ring-1 ring-gold/40 sm:block">
            <p class="font-display text-lg font-bold leading-none">Est.</p>
            <p class="mt-1 text-[9px] uppercase tracking-luxe text-white/80">Rustenburg</p>
          </div>

          <div class="absolute -left-4 bottom-10 z-20 hidden rounded-full border border-white/50 bg-white/85 px-4 py-2 text-[9px] font-semibold uppercase tracking-luxe text-ink shadow-soft backdrop-blur-md dark:border-white/15 dark:bg-white/10 dark:text-bone sm:block">
            2027 intake open
          </div>
        </div>
      </div>
    </section>

    <!-- Discipline marquee -->
    <div class="border-y border-white/50 bg-white/35 py-5 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03]">
      <div class="marquee" aria-hidden="true">
        <span v-for="(item, i) in [...marqueeItems, ...marqueeItems]" :key="`${item}-${i}`" class="flex items-center gap-10">
          <span class="font-display text-2xl italic text-ink/80 dark:text-bone/80 sm:text-3xl">{{ item }}</span>
          <span class="h-1.5 w-1.5 rounded-full bg-champagne" />
        </span>
      </div>
    </div>

    <!-- Introduction -->
    <section class="section">
      <div class="wrap grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
        <div>
          <p class="eyebrow">The academy</p>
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
          <NuxtLink to="/about" class="link-arrow mt-8">Read the full story</NuxtLink>
        </div>
      </div>
    </section>

    <!-- CEO feature -->
    <section class="relative border-y border-white/50 bg-white/40 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.04] sm:py-24">
      <div class="wrap grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div class="relative order-2 lg:order-1 lg:pl-8">
          <div
            class="pointer-events-none absolute -left-4 top-8 hidden h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.3),rgba(212,175,55,0))] blur-2xl sm:block"
            aria-hidden="true"
          />

          <div class="relative mx-auto w-full max-w-sm pb-12">
            <!-- Offset gold hairline arch -->
            <div
              class="arch-sm pointer-events-none absolute inset-x-0 top-0 aspect-[4/5] translate-x-3 translate-y-3 border border-gold/50 sm:translate-x-4 sm:translate-y-4"
              aria-hidden="true"
            />

            <div class="arch-sm image-frame relative aspect-[4/5]">
              <img
                src="/images/team/nthabiseng-seerane-ceo.webp"
                alt="Nthabiseng Seerane, founder of BKN Beauty Academy"
                loading="lazy"
                class="object-top"
              />
            </div>

            <!-- Vertical rail -->
            <p
              class="absolute -left-7 top-12 hidden text-[9px] uppercase tracking-luxe text-taupe [writing-mode:vertical-rl] dark:text-sand/40 sm:block"
            >
              Founder &amp; CEO
            </p>

            <!-- Monogram seal -->
            <div
              class="absolute right-3 top-5 grid h-12 w-12 place-items-center rounded-full border border-gold/40 bg-[linear-gradient(140deg,#1B3A2B,#14251D_55%,#3A2F12)] shadow-lift ring-4 ring-[#FBF7EE] dark:ring-espresso sm:-right-5 sm:top-8 sm:h-16 sm:w-16"
            >
              <span class="font-display text-sm italic tracking-tight text-gold sm:text-base">NS</span>
            </div>

            <!-- Quote card -->
            <figure
              class="absolute inset-x-4 bottom-0 rounded-2xl border border-gold/25 bg-[linear-gradient(135deg,#14251D,#1B3A2B_60%,#3A2F12)] px-6 py-5 text-bone shadow-lift"
            >
              <blockquote class="font-display text-base italic leading-snug">
                "One More Time, Let's Work!"
              </blockquote>
              <figcaption class="mt-2 flex items-center gap-2 text-[9px] uppercase tracking-luxe text-gold/80">
                <span class="h-px w-5 bg-gold/60" aria-hidden="true" />
                Nthabiseng J. Seerane
              </figcaption>
            </figure>
          </div>
        </div>

        <div class="order-1 lg:order-2">
          <p class="eyebrow">Meet the founder</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">
            A modern-day CEO<br />
            with a <span class="italic text-champagne">mother's heart.</span>
          </h2>
          <p class="body-copy mt-7">
            Nthabiseng Seerane built this academy step by step — training students in beauty, nails,
            make-up, hair and professionalism while teaching the discipline and self-belief that turn
            a skill into a livelihood.
          </p>
          <p class="body-copy mt-4">
            Today she stands as a recognised business leader and mentor, proof that a girl from our
            community can become a teacher, a founder and a winner.
          </p>
          <NuxtLink to="/about" class="link-arrow mt-8">Meet the team</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Team -->
    <section class="section">
      <div class="wrap">
        <div class="text-center">
          <p class="eyebrow justify-center">The people</p>
          <h2 class="display-2 mt-5 text-ink dark:text-bone">Learn from practitioners.</h2>
          <p class="lead mx-auto mt-5 max-w-xl">
            Working beauty professionals who teach the standards of the industry — and the heart behind them.
          </p>
        </div>

        <div class="mt-14 grid gap-10 sm:grid-cols-3">
          <figure v-for="member in team" :key="member.name" class="group text-center">
            <div class="arch-sm image-frame mx-auto aspect-[3/4] max-w-[260px] bg-sand dark:bg-cocoa">
              <img v-if="member.image" :src="member.image" :alt="`${member.name}, ${member.role}`" loading="lazy" />
              <div v-else class="flex h-full items-center justify-center bg-blush dark:bg-cocoa">
                <span class="font-display text-5xl italic text-espresso/50 dark:text-gold/60">{{ member.initials }}</span>
              </div>
            </div>
            <figcaption>
              <h3 class="mt-5 font-display text-xl text-ink dark:text-bone">{{ member.name }}</h3>
              <p class="mt-1 text-[10px] uppercase tracking-luxe text-champagne">{{ member.role }}</p>
              <p class="mt-2 text-sm text-muted dark:text-sand/60">{{ member.field }}</p>
            </figcaption>
          </figure>
        </div>

        <p class="mx-auto mt-12 max-w-2xl text-center text-sm leading-relaxed text-muted dark:text-sand/70">
          To reach any member of our faculty, call
          <a href="tel:+27638429997" class="link-line">+27 63 842 9997</a> or email
          <a href="mailto:nthabi@bknbeautyacademy.co.za" class="link-line break-all">nthabi@bknbeautyacademy.co.za</a>.
          Individual qualification details are available on request.
        </p>
      </div>
    </section>

    <!-- Full courses -->
    <section class="section">
      <div class="wrap">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">Full programmes</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">Build your craft.</h2>
          </div>
          <p class="max-w-sm text-sm leading-relaxed text-muted dark:text-sand/70">
            Combine short courses into a full qualification. Choose the duration that suits your
            life, then pick your modules when you apply.
          </p>
        </div>

        <div class="mt-12 grid gap-6 md:grid-cols-3">
          <NuxtLink
            v-for="(course, i) in fullCourses"
            :key="course.slug"
            :to="`/courses/${course.slug}`"
            class="group card-lift card flex flex-col overflow-hidden"
          >
            <div class="image-frame aspect-[4/3]">
              <img :src="course.image" :alt="course.name" loading="lazy" />
              <span class="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[9px] font-semibold uppercase tracking-luxe text-ink backdrop-blur">
                {{ course.durationMonths }} months
              </span>
            </div>
            <div class="flex flex-1 flex-col p-6">
              <div class="flex items-baseline justify-between gap-3">
                <h3 class="font-display text-2xl text-ink dark:text-bone">{{ course.name }}</h3>
                <span class="font-display text-sm italic text-champagne">{{ String(i + 1).padStart(2, '0') }}</span>
              </div>
              <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">{{ course.blurb }}</p>
              <div class="mt-6 flex items-end justify-between border-t border-line pt-5 dark:border-line-dark">
                <p class="text-[10px] uppercase tracking-wide text-taupe dark:text-sand/45">
                  From<br />
                  <span class="mt-1 block font-display text-xl normal-case tracking-normal text-ink dark:text-bone">
                    R{{ formatPrice(course.price) }}
                  </span>
                </p>
                <span class="link-arrow">View course</span>
              </div>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Short courses -->
    <section class="border-y border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">Short courses</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">One skill. One start.</h2>
          </div>
          <NuxtLink to="/courses" class="link-arrow">See all courses</NuxtLink>
        </div>

        <div class="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          <NuxtLink
            v-for="course in shortCourses"
            :key="course.slug"
            :to="`/courses/${course.slug}`"
            class="group block"
          >
            <div class="image-frame aspect-square rounded-full ring-1 ring-white/70 dark:ring-white/10">
              <img :src="course.image" :alt="course.name" loading="lazy" />
              <span class="absolute inset-0 bg-gradient-to-t from-espresso/45 via-espresso/5 to-transparent transition-opacity duration-500 group-hover:opacity-40" aria-hidden="true" />
            </div>
            <h3 class="mt-4 text-center font-display text-lg text-ink transition-colors duration-300 group-hover:text-champagne dark:text-bone dark:group-hover:text-gold">{{ course.name }}</h3>
            <p class="mt-1 text-center text-[10px] uppercase tracking-wide text-taupe dark:text-sand/45">
              R{{ formatPrice(course.price) }}
            </p>
          </NuxtLink>
        </div>

        <p class="mt-12 text-center text-sm leading-relaxed text-muted dark:text-sand/70">
          Beyond the six disciplines, we run
          <NuxtLink to="/courses" class="link-line">specialized workshops</NuxtLink>
          for students and working professionals.
        </p>
      </div>
    </section>

    <!-- Credentials band -->
    <section class="band-ink border-y border-white/10 py-20">
      <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(45,122,85,0.9),rgba(212,175,55,0.9),rgba(62,140,104,0.9),transparent)]" aria-hidden="true" />
      <div class="wrap grid gap-12 sm:grid-cols-3">
        <div v-for="(item, i) in credentials" :key="item.title" class="sm:border-l sm:border-white/10 sm:pl-10 sm:first:border-l-0 sm:first:pl-0">
          <p class="font-display text-sm italic text-gold">{{ String(i + 1).padStart(2, '0') }}</p>
          <h3 class="mt-4 font-display text-3xl">{{ item.title }}</h3>
          <p class="mt-3 max-w-xs text-sm leading-relaxed text-bone/60">{{ item.body }}</p>
        </div>
      </div>
    </section>

    <!-- Gallery preview -->
    <section class="border-t border-white/50 bg-white/35 py-20 backdrop-blur-sm dark:border-white/10 dark:bg-white/[0.03] sm:py-24">
      <div class="wrap">
        <div class="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="eyebrow">The work</p>
            <h2 class="display-2 mt-5 text-ink dark:text-bone">Made by our students.</h2>
          </div>
          <NuxtLink to="/gallery" class="link-arrow">Enter the gallery</NuxtLink>
        </div>

        <div class="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <NuxtLink
            v-for="(src, i) in previewImages"
            :key="src"
            to="/gallery"
            class="group relative overflow-hidden rounded-[1.75rem] ring-1 ring-white/50 transition-shadow duration-500 hover:shadow-lift dark:ring-white/10"
            :class="i === 0 ? 'col-span-2 row-span-2' : ''"
          >
            <div class="image-frame h-full w-full" :class="i === 0 ? 'aspect-square sm:aspect-auto sm:h-full' : 'aspect-square'">
              <img
                :src="`${src.slice(0, -5)}-sm.webp`"
                :srcset="`${src.slice(0, -5)}-sm.webp 640w, ${src} 1280w`"
                :sizes="i === 0 ? '(min-width: 640px) 50vw, 90vw' : '(min-width: 640px) 25vw, 45vw'"
                alt="Student work at BKN Beauty Academy"
                loading="lazy"
                decoding="async"
              />
            </div>
            <span class="absolute inset-0 rounded-[1.75rem] bg-espresso/0 transition-colors duration-500 group-hover:bg-espresso/15" aria-hidden="true" />
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Visit -->
    <section class="section">
      <div class="wrap grid items-center gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-16">
        <div>
          <p class="eyebrow">Visit us</p>
          <h2 class="display-2 mt-6 text-ink dark:text-bone">
            121 Kerk Street,<br />
            <span class="italic text-champagne">Rustenburg.</span>
          </h2>
          <p class="lead mt-6 max-w-lg">
            Come and see the studios, meet the trainers and talk through the course that fits you.
            Walk-ins are welcome during the week.
          </p>
          <div class="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted dark:text-sand/70">
            <a href="tel:+27638429997" class="link-line">+27 63 842 9997</a>
            <a href="tel:+27640586323" class="link-line">064 058 6323</a>
          </div>
        </div>
        <div class="card p-6 sm:p-8">
          <p class="text-[10px] uppercase tracking-luxe text-champagne">Studio hours</p>
          <dl class="mt-5 divide-y divide-line text-sm dark:divide-line-dark">
            <div class="flex items-center justify-between py-3">
              <dt class="text-muted dark:text-sand/70">Monday – Friday</dt>
              <dd class="text-ink dark:text-bone">09:00 – 17:00</dd>
            </div>
            <div class="flex items-center justify-between py-3">
              <dt class="text-muted dark:text-sand/70">Saturday</dt>
              <dd class="text-ink dark:text-bone">By appointment</dd>
            </div>
            <div class="flex items-center justify-between py-3">
              <dt class="text-muted dark:text-sand/70">Sunday</dt>
              <dd class="text-ink dark:text-bone">Closed</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { setCustomSeoMeta } from '~/composables/useSeoMeta';
import { shortCourses, fullCourses } from '~/data/courses';

const team = [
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

const marqueeItems = [
  'Makeup Artistry',
  'Nail Technology',
  'Eyelashes',
  'Waxing',
  'Facials',
  'Massage',
  'Specialized Workshops'
];

const credentials = [
  { title: 'Accredited', body: 'Certificates awarded through recognised collaboration.' },
  { title: 'Hands-on', body: 'Real tools, real clients and studio practice from day one.' },
  { title: 'Career-ready', body: 'Business and professional skills to help you earn.' }
];

const previewImages = [
  '/images/gallery/makeup-artistry/makeup-artistry-03.webp',
  '/images/gallery/nail-technology/nail-technology-03.webp',
  '/images/gallery/student-work-showcase/student-work-showcase-05.webp',
  '/images/gallery/workshop-sessions/workshop-sessions-01.webp',
  '/images/gallery/makeup-artistry/makeup-artistry-07.webp'
];

setCustomSeoMeta({
  title: 'BKN Beauty Academy | Accredited Beauty Courses in Rustenburg, South Africa',
  description:
    'Join BKN Beauty Academy in Rustenburg for accredited beauty courses — makeup, nails, eyelashes, waxing, facials, massage and specialized workshops. Short courses and full programmes. Enquire today.',
  keywords:
    'beauty academy, beauty courses, beauty school, rustenburg, south africa, accredited courses, makeup course, nail technology, eyelash course, waxing, facial, massage, specialized workshops, beauty training',
  ogTitle: 'BKN Beauty Academy | Accredited Beauty Courses in Rustenburg',
  ogDescription:
    'Short and full beauty courses in makeup, nails, eyelashes, waxing, facials and massage, plus specialized workshops. Crafting careers in beauty.',
  ogImage: '/images/team/nthabiseng-seerane-ceo.jpg',
  twitterTitle: 'BKN Beauty Academy | Accredited Beauty Courses in Rustenburg',
  twitterDescription: 'Short and full beauty courses in makeup, nails, eyelashes, waxing, facials and massage, plus specialized workshops.',
  twitterImage: '/images/gallery/makeup-artistry/makeup-artistry-01.jpg'
});
</script>
