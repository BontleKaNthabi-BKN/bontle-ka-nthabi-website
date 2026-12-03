<template>
  <div class="relative">
    <!-- Micro bar -->
    <div class="hidden bg-[radial-gradient(40rem_20rem_at_10%_-40%,#5A1450_0%,transparent_60%),linear-gradient(90deg,#170A1F_0%,#2E1140_55%,#47164E_100%)] text-bone/70 md:block">
      <div class="wrap flex h-9 items-center justify-between text-[9px] uppercase tracking-luxe">
        <p class="flex items-center gap-2">
          <span class="inline-block h-1.5 w-1.5 rounded-full bg-rose shadow-[0_0_12px_rgba(255,45,126,0.95)]" aria-hidden="true" />
          Rustenburg · North West
        </p>
        <div class="flex items-center gap-7">
          <a href="tel:+27638429997" class="transition-colors duration-300 hover:text-rose">+27 63 842 9997</a>
          <a href="mailto:nthabi@bknbeautyacademy.co.za" class="transition-colors duration-300 hover:text-rose">
            nthabi@bknbeautyacademy.co.za
          </a>
        </div>
      </div>
    </div>

    <!-- Main navigation -->
    <nav
      class="relative border-b border-white/60 bg-pearl/75 shadow-[0_1px_0_rgba(255,45,126,0.08)] backdrop-blur-2xl dark:border-white/10 dark:bg-espresso/80"
      aria-label="Primary"
    >
      <div class="wrap flex h-[76px] items-center justify-between gap-6 lg:h-20">
        <NuxtLink
          to="/"
          class="group flex shrink-0 items-center rounded-2xl bg-white/90 px-3 py-2 shadow-[0_12px_30px_-18px_rgba(88,17,65,0.65)] ring-1 ring-black/5 backdrop-blur-md transition-transform duration-700 ease-luxe hover:-translate-y-0.5"
          aria-label="BKN Beauty Academy home"
        >
          <img
            src="/images/logo.png"
            alt="BKN Beauty Academy"
            class="h-11 w-auto object-contain transition-transform duration-700 ease-luxe group-hover:scale-[1.03] sm:h-12"
          />
        </NuxtLink>

        <div class="hidden items-center gap-1 lg:flex">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="group relative rounded-full px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted transition-all duration-300 hover:bg-white/70 hover:text-ink dark:text-sand/70 dark:hover:bg-white/10 dark:hover:text-bone xl:px-4"
            :class="{ 'bg-white/80 text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] dark:bg-white/10 dark:text-bone': isActive(link.to) }"
          >
            {{ link.label }}
            <span
              class="absolute inset-x-4 bottom-1 h-0.5 rounded-full bg-[linear-gradient(90deg,#FF2D7E,#7B2BFF,#FF7A45)] shadow-[0_0_10px_rgba(255,45,126,0.6)] transition-transform duration-500 ease-luxe"
              :class="isActive(link.to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>

        <div class="flex items-center gap-1.5 sm:gap-3">
          <NuxtLink to="/application" class="btn-dark hidden !px-5 !py-2.5 text-[11px] xl:inline-flex">
            Apply now
          </NuxtLink>
          <NuxtLink to="/enquiry" class="hidden btn-ghost xl:inline-flex">
            Enquire
          </NuxtLink>
          <ColorModeToggle />
          <button
            type="button"
            class="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/55 text-ink backdrop-blur-md transition-all duration-300 hover:border-champagne/40 hover:bg-white hover:text-champagne dark:border-white/15 dark:bg-white/5 dark:text-bone dark:hover:bg-white/10 lg:hidden"
            :aria-expanded="mobileMenuOpen"
            aria-controls="mobile-menu"
            aria-label="Toggle navigation menu"
            @click="mobileMenuOpen = !mobileMenuOpen"
          >
            <svg v-if="!mobileMenuOpen" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-width="1.5" d="M3 6h18M3 12h18M3 18h18" />
            </svg>
            <svg v-else class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile menu -->
    <Transition
      enter-active-class="transition duration-500 ease-luxe"
      enter-from-class="-translate-y-4 opacity-0"
      leave-active-class="transition duration-300 ease-luxe"
      leave-to-class="-translate-y-4 opacity-0"
    >
      <div
        v-if="mobileMenuOpen"
        id="mobile-menu"
        class="absolute inset-x-0 top-full overflow-hidden border-b border-white/60 bg-pearl/95 shadow-lift backdrop-blur-2xl dark:border-white/10 dark:bg-espresso/95 lg:hidden"
      >
        <div class="wrap py-6">
          <NuxtLink
            v-for="(link, index) in links"
            :key="link.to"
            :to="link.to"
            class="group flex items-baseline justify-between border-b border-line/70 py-4 dark:border-white/10"
            @click="mobileMenuOpen = false"
          >
            <span class="flex items-baseline gap-4">
              <span class="font-display text-xs italic text-champagne">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="font-display text-2xl font-semibold text-ink dark:text-bone">{{ link.label }}</span>
            </span>
            <span class="text-champagne transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true">→</span>
          </NuxtLink>

          <div class="mt-6 flex flex-col gap-3 sm:flex-row">
            <NuxtLink to="/application" class="btn-dark w-full sm:w-auto" @click="mobileMenuOpen = false">
              Apply now
            </NuxtLink>
            <NuxtLink to="/enquiry" class="btn-outline w-full sm:w-auto" @click="mobileMenuOpen = false">
              Ask a question
            </NuxtLink>
          </div>

          <div class="mt-6 space-y-2 text-[11px] uppercase tracking-wide text-muted dark:text-sand/70">
            <a href="tel:+27638429997" class="block hover:text-champagne">+27 63 842 9997</a>
            <a href="mailto:nthabi@bknbeautyacademy.co.za" class="block lowercase tracking-normal hover:text-champagne">
              nthabi@bknbeautyacademy.co.za
            </a>
            <p class="pt-2 text-[9px] tracking-luxe">121 Kerk St · Rustenburg</p>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import ColorModeToggle from './ColorModeToggle.vue';

const mobileMenuOpen = ref(false);
const route = useRoute();

const links = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Courses', to: '/courses' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'Admissions', to: '/admissions' },
  { label: 'Contact', to: '/contact' },
];

const isActive = (path: string) => {
  if (path === '/') return route.path === '/';
  return route.path === path || route.path.startsWith(`${path}/`);
};

watch(
  () => route.fullPath,
  () => {
    mobileMenuOpen.value = false;
  }
);
</script>
