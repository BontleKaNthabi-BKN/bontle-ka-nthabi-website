<template>
  <div
    v-if="images.length"
    class="relative rounded-xl overflow-hidden shadow-md bg-gray-100 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-green"
    tabindex="0"
    role="group"
    :aria-label="title ? `${title} slideshow` : 'Image slideshow'"
    @mouseenter="pause"
    @mouseleave="resume"
    @keydown.left.prevent="prev"
    @keydown.right.prevent="next"
  >
    <div class="aspect-[4/3] w-full">
      <img
        v-for="(src, i) in images"
        v-show="i === current"
        :key="src"
        :src="src"
        :alt="`${title || 'Gallery image'} ${i + 1} of ${images.length}`"
        loading="lazy"
        decoding="async"
        class="w-full h-full object-cover object-center"
      />
    </div>

    <template v-if="images.length > 1">
      <!-- Prev / Next -->
      <button
        type="button"
        class="absolute left-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 flex items-center justify-center"
        aria-label="Previous image"
        @click="prev"
      >
        ‹
      </button>
      <button
        type="button"
        class="absolute right-2 top-1/2 -translate-y-1/2 bg-black/40 hover:bg-black/60 text-white rounded-full w-9 h-9 flex items-center justify-center"
        aria-label="Next image"
        @click="next"
      >
        ›
      </button>

      <!-- Dots -->
      <div class="absolute bottom-2 left-0 right-0 flex justify-center gap-2">
        <button
          v-for="(src, i) in images"
          :key="`dot-${src}`"
          type="button"
          class="w-2.5 h-2.5 rounded-full"
          :class="i === current ? 'bg-white' : 'bg-white/50 hover:bg-white/80'"
          :aria-label="`Go to image ${i + 1}`"
          :aria-current="i === current"
          @click="go(i)"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{ images: string[]; title?: string; interval?: number }>(),
  { title: '', interval: 5000 }
);

const current = ref(0);
let timer: ReturnType<typeof setInterval> | null = null;

const next = () => {
  current.value = (current.value + 1) % props.images.length;
};
const prev = () => {
  current.value = (current.value - 1 + props.images.length) % props.images.length;
};
const go = (i: number) => {
  current.value = i;
};

const start = () => {
  if (props.images.length > 1 && timer === null) {
    timer = setInterval(next, props.interval);
  }
};
const pause = () => {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
};
const resume = () => start();

onMounted(start);
onBeforeUnmount(pause);
</script>
