<template>
  <div>
    <h3 class="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-1">{{ title }}</h3>
    <p class="text-gray-600 dark:text-gray-300 mb-4">{{ description }}</p>

    <!-- Thumbnail grid -->
    <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
      <button
        v-for="(src, i) in images"
        :key="src"
        type="button"
        class="group block rounded-lg overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary-green"
        :aria-label="`View ${title} image ${i + 1} of ${images.length}`"
        @click="open(i)"
      >
        <img
          :src="src"
          :alt="`${title} ${i + 1}`"
          loading="lazy"
          decoding="async"
          class="aspect-square w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </button>
    </div>

    <!-- Lightbox -->
    <Teleport to="body">
      <div
        v-if="isOpen"
        class="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="`${title} image viewer`"
        @click.self="close"
      >
        <!-- Close -->
        <button
          type="button"
          class="absolute top-4 right-4 text-white/80 hover:text-white text-3xl leading-none w-10 h-10 flex items-center justify-center"
          aria-label="Close"
          @click="close"
        >
          ×
        </button>

        <!-- Prev -->
        <button
          v-if="images.length > 1"
          type="button"
          class="absolute left-2 sm:left-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full w-11 h-11 flex items-center justify-center text-2xl"
          aria-label="Previous image"
          @click.stop="prev"
        >
          ‹
        </button>

        <figure class="max-w-5xl max-h-[85vh] flex flex-col items-center">
          <img
            :src="images[current]"
            :alt="`${title} ${current + 1} of ${images.length}`"
            class="max-h-[80vh] max-w-full object-contain rounded"
          />
          <figcaption class="mt-3 text-white/80 text-sm">
            {{ title }} — {{ current + 1 }} / {{ images.length }}
          </figcaption>
        </figure>

        <!-- Next -->
        <button
          v-if="images.length > 1"
          type="button"
          class="absolute right-2 sm:right-6 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 rounded-full w-11 h-11 flex items-center justify-center text-2xl"
          aria-label="Next image"
          @click.stop="next"
        >
          ›
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{ title: string; description?: string; images: string[] }>();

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

// Lock body scroll while the lightbox is open and bind keyboard navigation.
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
