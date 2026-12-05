<template>
  <section class="border-t border-white/60 py-14 dark:border-white/10 sm:py-16">
    <div class="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-14">
      <div class="lg:sticky lg:top-32">
        <p class="font-display text-sm italic text-champagne">{{ indexLabel }}</p>
        <h3 class="mt-3 font-display text-3xl leading-tight tracking-[-0.01em] text-ink dark:text-bone sm:text-4xl">
          {{ title }}
        </h3>
        <p v-if="description" class="mt-4 max-w-sm text-sm leading-relaxed text-muted dark:text-sand/70">
          {{ description }}
        </p>
        <p class="mt-6 text-[10px] uppercase tracking-luxe text-taupe dark:text-sand/45">
          {{ images.length }} {{ images.length === 1 ? 'image' : 'images' }}
        </p>
      </div>

      <!-- Thumbnail grid -->
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <button
          v-for="(src, i) in images"
          :key="src"
          type="button"
          class="group relative block aspect-square overflow-hidden rounded-[1.25rem] bg-sand ring-1 ring-white/60 transition-all duration-500 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-champagne dark:bg-cocoa dark:ring-white/10"
          :aria-label="`View ${title} image ${i + 1} of ${images.length}`"
          @click="open(i)"
        >
          <!-- Thumbnails always load the small 640w variant (~38KB). The full
               image is only fetched by the lightbox below, on click. -->
          <img
            :src="`${src.slice(0, -5)}-sm.webp`"
            :alt="`${title} — student work ${i + 1}`"
            loading="lazy"
            decoding="async"
            class="h-full w-full object-cover object-center transition-transform duration-[1.2s] ease-luxe group-hover:scale-105"
          />
          <span class="absolute inset-0 bg-gradient-to-t from-plum/65 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" aria-hidden="true" />
          <span class="absolute bottom-3 left-3 translate-y-2 font-display text-xs italic text-bone opacity-0 transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100">
            View {{ String(i + 1).padStart(2, '0') }}
          </span>
        </button>
      </div>
    </div>

    <!-- Lightbox -->
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[80] flex items-center justify-center bg-espresso/95 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      :aria-label="`${title} image viewer`"
      @click.self="close"
    >
      <button
        type="button"
        class="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-xl text-bone/80 backdrop-blur transition-colors hover:border-rose hover:text-rose"
        aria-label="Close image viewer"
        @click="close"
      >
        ×
      </button>

      <button
        v-if="images.length > 1"
        type="button"
        class="absolute left-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-bone/80 backdrop-blur transition-colors hover:border-rose hover:text-rose sm:left-8"
        aria-label="Previous image"
        @click.stop="prev"
      >
        ‹
      </button>

      <figure class="flex max-h-[88vh] max-w-5xl flex-col items-center">
        <img
          :src="images[current]"
          :alt="`${title} ${current + 1} of ${images.length}`"
          class="max-h-[80vh] max-w-full object-contain"
        />
        <figcaption class="mt-4 flex items-center gap-3 text-[10px] uppercase tracking-wide text-bone/60">
          <span class="text-gold">{{ title }}</span>
          <span class="h-px w-8 bg-gold/40" aria-hidden="true" />
          <span>{{ String(current + 1).padStart(2, '0') }} / {{ String(images.length).padStart(2, '0') }}</span>
        </figcaption>
      </figure>

      <button
        v-if="images.length > 1"
        type="button"
        class="absolute right-3 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/5 text-2xl text-bone/80 backdrop-blur transition-colors hover:border-rose hover:text-rose sm:right-8"
        aria-label="Next image"
        @click.stop="next"
      >
        ›
      </button>
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string;
  description?: string;
  images: string[];
  index?: number;
}>();

const indexLabel = computed(() => String((props.index ?? 0) + 1).padStart(2, '0'));

const isOpen = ref(false);
const current = ref(0);

const open = (i: number) => {
  current.value = i;
  isOpen.value = true;
};
const close = () => {
  isOpen.value = false;
};
const next = () => {
  current.value = (current.value + 1) % props.images.length;
};
const prev = () => {
  current.value = (current.value - 1 + props.images.length) % props.images.length;
};

const onKeydown = (e: KeyboardEvent) => {
  if (!isOpen.value) return;
  if (e.key === 'Escape') close();
  else if (e.key === 'ArrowRight') next();
  else if (e.key === 'ArrowLeft') prev();
};

watch(isOpen, (openNow) => {
  if (typeof document === 'undefined') return;
  document.body.style.overflow = openNow ? 'hidden' : '';
});

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  if (typeof document !== 'undefined') document.body.style.overflow = '';
});
</script>
