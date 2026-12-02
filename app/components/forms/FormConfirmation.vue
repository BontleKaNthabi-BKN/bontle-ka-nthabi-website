<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-[90] flex items-center justify-center bg-espresso/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div v-if="showConfirmation" class="w-full max-w-md border border-line bg-porcelain p-8 text-center shadow-lift dark:border-line-dark dark:bg-cocoa sm:p-10">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-champagne">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-8 w-8 text-champagne"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 class="mt-6 font-display text-3xl text-ink dark:text-bone">Thank you</h2>
        <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">
          Your {{ formType }} has been submitted successfully.
        </p>
        <p v-if="submissionId" class="mt-4 text-[10px] uppercase tracking-luxe text-champagne">
          Reference: <span class="not-italic tracking-normal">{{ submissionId }}</span>
        </p>
        <p class="mt-4 text-sm leading-relaxed text-muted dark:text-sand/70">
          We will review your submission and get back to you shortly.
        </p>
        <div class="mt-8 flex justify-center">
          <button type="button" class="btn-dark" @click="closeConfirmation">Close</button>
        </div>
      </div>

      <div v-else-if="showError" class="w-full max-w-md border border-line bg-porcelain p-8 text-center shadow-lift dark:border-line-dark dark:bg-cocoa sm:p-10">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-rose">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-8 w-8 text-rose"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
        <h2 class="mt-6 font-display text-3xl text-ink dark:text-bone">Submission failed</h2>
        <p class="mt-3 text-sm leading-relaxed text-muted dark:text-sand/70">{{ errorMessage }}</p>
        <div class="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" class="btn-outline" @click="retrySubmission">Retry</button>
          <button type="button" class="btn-dark" @click="closeError">Close</button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
// Define props
interface Props {
  showConfirmation?: boolean;
  showError?: boolean;
  submissionId?: string;
  formType?: string;
  errorMessage?: string;
}

withDefaults(defineProps<Props>(), {
  showConfirmation: false,
  showError: false,
  submissionId: '',
  formType: 'form',
  errorMessage: 'An error occurred during submission.'
});

// Define emits
const emit = defineEmits<{
  'close': [];
  'retry': [];
}>();

// Close confirmation
const closeConfirmation = () => {
  emit('close');
};

// Close error message
const closeError = () => {
  emit('close');
};

// Retry submission
const retrySubmission = () => {
  emit('retry');
};
</script>
