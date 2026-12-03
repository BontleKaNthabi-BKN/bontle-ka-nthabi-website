<template>
  <footer
    class="relative mt-6 overflow-hidden rounded-t-[2.5rem] border-t border-white/15 bg-[radial-gradient(90rem_50rem_at_15%_-10%,#1F4A36_0%,transparent_55%),radial-gradient(70rem_40rem_at_95%_10%,#3A2F12_0%,transparent_50%),linear-gradient(180deg,#12201A_0%,#0A120E_100%)] text-bone sm:mt-10 sm:rounded-t-[3rem]"
  >
    <div class="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,rgba(45,122,85,0.9),rgba(212,175,55,0.9),rgba(62,140,104,0.9),transparent)]" aria-hidden="true" />
    <div class="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full bg-gold/15 blur-3xl" aria-hidden="true" />
    <div class="wrap relative">
      <!-- Statement -->
      <div class="grid gap-10 border-b border-white/10 py-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:py-20">
        <div>
          <p class="eyebrow text-gold">Bontle Ka Nthabi · Est. Rustenburg</p>
          <h2 class="mt-6 font-display text-4xl font-semibold leading-[0.98] tracking-[-0.035em] text-bone sm:text-5xl lg:text-6xl">
            Crafting careers<br />
            <span class="italic text-gold">in beauty.</span>
          </h2>
        </div>
        <div class="lg:justify-self-end lg:text-right">
          <p class="max-w-md text-sm leading-relaxed text-bone/60">
            Accredited training in makeup, nails, lashes, waxing, facials and massage — taught in the
            heart of Rustenburg for the next generation of beauty professionals.
          </p>
          <NuxtLink to="/enquiry" class="btn-gold mt-6">Start an enquiry</NuxtLink>
        </div>
      </div>

      <!-- Columns -->
      <div class="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <NuxtLink
            to="/"
            class="group relative inline-flex"
            aria-label="BKN Beauty Academy home"
          >
            <span
              class="logo-aura pointer-events-none absolute left-1/2 top-1/2 h-[165%] w-[130%] -translate-x-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <img
              src="/images/brand/logo-mark.png"
              alt="BKN Beauty Academy"
              width="441"
              height="240"
              loading="lazy"
              class="logo-lockup relative h-16 w-auto max-w-none object-contain transition-transform duration-700 ease-luxe group-hover:scale-[1.03] sm:h-20"
            />
          </NuxtLink>
          <p class="mt-6 max-w-xs text-sm leading-relaxed text-bone/55">
            A beauty academy built on skill, dignity and self-belief. One more time, let's work.
          </p>
          <p class="mt-6 text-[10px] uppercase tracking-luxe text-gold">
            Director &amp; CEO<br />
            <span class="mt-1 inline-block font-display text-lg normal-case tracking-normal text-bone">
              Nthabiseng J. Seerane
            </span>
          </p>
        </div>

        <nav aria-label="Footer navigation">
          <h3 class="text-[10px] font-semibold uppercase tracking-luxe text-gold">Explore</h3>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="link in exploreLinks" :key="link.to">
              <NuxtLink :to="link.to" class="group inline-flex items-center gap-2 text-bone/60 transition-colors duration-300 hover:text-bone">
                <span class="h-px w-0 bg-[linear-gradient(90deg,#D4AF37,#2F7A5A)] transition-all duration-500 ease-luxe group-hover:w-4" aria-hidden="true" />
                {{ link.label }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <nav aria-label="Programmes">
          <h3 class="text-[10px] font-semibold uppercase tracking-luxe text-gold">Programmes</h3>
          <ul class="mt-5 space-y-3 text-sm">
            <li v-for="course in programmes" :key="course.slug">
              <NuxtLink
                :to="`/courses/${course.slug}`"
                class="group inline-flex items-center gap-2 text-bone/60 transition-colors duration-300 hover:text-bone"
              >
                <span class="h-px w-0 bg-[linear-gradient(90deg,#D4AF37,#2F7A5A)] transition-all duration-500 ease-luxe group-hover:w-4" aria-hidden="true" />
                {{ course.name }}
              </NuxtLink>
            </li>
          </ul>
        </nav>

        <div>
          <h3 class="text-[10px] font-semibold uppercase tracking-luxe text-gold">Visit the academy</h3>
          <address class="mt-5 space-y-4 text-sm not-italic text-bone/60">
            <p>121 Kerk Street<br />Rustenburg, 2999<br />North West, South Africa</p>
            <p class="space-y-1">
              <a href="tel:+27638429997" class="block transition-colors hover:text-gold">+27 63 842 9997</a>
              <a href="tel:+27640586323" class="block transition-colors hover:text-gold">064 058 6323</a>
            </p>
            <p>
              <a href="mailto:nthabi@bknbeautyacademy.co.za" class="block break-all text-xs lowercase tracking-normal transition-colors hover:text-gold">
                nthabi@bknbeautyacademy.co.za
              </a>
            </p>
            <p class="text-[10px] uppercase tracking-wide text-bone/40">
              Mon – Fri · 9:00 – 17:00<br />Saturday by appointment
            </p>
          </address>
        </div>
      </div>

      <!-- Bottom -->
      <div class="flex flex-col gap-4 border-t border-white/10 py-7 text-[10px] uppercase tracking-wide text-bone/40 md:flex-row md:items-center md:justify-between">
        <p>&copy; {{ new Date().getFullYear() }} Bontle Ka Nthabi (Pty) Ltd t/a BKN Beauty Academy</p>
        <div class="flex flex-wrap gap-x-6 gap-y-2">
          <NuxtLink to="/privacy-policy" class="transition-colors hover:text-gold">Privacy Policy</NuxtLink>
          <NuxtLink to="/terms-and-conditions" class="transition-colors hover:text-gold">Terms &amp; Conditions</NuxtLink>
          <NuxtLink to="/location" class="transition-colors hover:text-gold">Location</NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup lang="ts">
import { shortCourses } from '~/data/courses';

const exploreLinks = [
  { label: 'Home', to: '/' },
  { label: 'About the academy', to: '/about' },
  { label: 'All courses', to: '/courses' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Contact', to: '/contact' }
];

// A representative selection keeps the footer tidy while linking to real programmes.
const programmes = shortCourses.slice(0, 5);
</script>
