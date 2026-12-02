<template>
  <div class="relative">
    <!-- Micro bar -->
    <div class="hidden bg-ink text-bone/70 md:block">
      <div class="wrap flex h-9 items-center justify-between text-[9px] uppercase tracking-luxe">
        <p class="flex items-center gap-2">
          <span class="inline-block h-1 w-1 rounded-full bg-champagne" aria-hidden="true" />
          Rustenburg · North West
        </p>
        <div class="flex items-center gap-7">
          <a href="tel:+27638429997" class="transition-colors duration-300 hover:text-gold">+27 63 842 9997</a>
          <a href="mailto:nthabi@bknbeautyacademy.co.za" class="transition-colors duration-300 hover:text-gold">
            nthabi@bknbeautyacademy.co.za
          </a>
        </div>
      </div>
    </div>

    <!-- Main navigation -->
    <nav
      class="border-b border-line/80 bg-bone/90 backdrop-blur-xl dark:border-line-dark dark:bg-espresso/90"
      aria-label="Primary"
    >
      <div class="wrap flex h-24 items-center justify-between gap-6">
        <NuxtLink to="/" class="group flex shrink-0 items-center" aria-label="BKN Beauty Academy home">
          <img
            src="/images/logo.png"
            alt="BKN Beauty Academy"
            class="h-16 w-auto object-contain transition-transform duration-700 ease-luxe group-hover:scale-[1.03] sm:h-[72px]"
          />
        </NuxtLink>

        <div class="hidden items-center gap-7 lg:flex xl:gap-9">
          <NuxtLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="group relative py-2 text-[10px] font-medium uppercase tracking-wide text-muted transition-colors duration-300 hover:text-ink dark:text-sand/70 dark:hover:text-bone"
            :class="{ 'text-ink dark:text-bone': isActive(link.to) }"
          >
            {{ link.label }}
            <span
              class="absolute inset-x-0 -bottom-0.5 h-px origin-left bg-champagne transition-transform duration-500 ease-luxe"
              :class="isActive(link.to) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'"
            />
          </NuxtLink>
        </div>

        <div class="flex items-center gap-1 sm:gap-3">
          <NuxtLink to="/enquiry" class="hidden xl:inline-flex btn-ghost">
            Enquire
          </NuxtLink>
          <span class="hidden h-6 w-px bg-line dark:bg-line-dark xl:block" aria-hidden="true" />
          <ColorModeToggle />
          <button
            type="button"
            class="inline-flex h-10 w-10 items-center justify-center border border-line text-ink transition-colors duration-300 hover:border-champagne hover:text-champagne dark:border-line-dark dark:text-bone lg:hidden"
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
        class="absolute inset-x-0 top-full border-b border-line bg-bone shadow-soft dark:border-line-dark dark:bg-espresso lg:hidden"
      >
        <div class="wrap py-6">
          <NuxtLink
            v-for="(link, index) in links"
            :key="link.to"
            :to="link.to"
            class="group flex items-baseline justify-between border-b border-line/80 py-4 dark:border-line-dark/80"
            @click="mobileMenuOpen = false"
          >
            <span class="flex items-baseline gap-4">
              <span class="font-display text-xs italic text-champagne">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="font-display text-3xl text-ink dark:text-bone">{{ link.label }}</span>
            </span>
            <span class="text-champagne transition-transform duration-500 group-hover:translate-x-1" aria-hidden="true">→</span>
          </NuxtLink>

          <div class="mt-7 space-y-2 text-[11px] uppercase tracking-wide text-muted dark:text-sand/70">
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
