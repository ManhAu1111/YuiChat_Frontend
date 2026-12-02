<script setup>
import BaseModal from './BaseModal.vue';

defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
  text: {
    type: String,
    required: true,
  },
});

const emit = defineEmits(['close']);
</script>

<template>
  <BaseModal
    :isOpen="isOpen"
    size="sm"
    :hideHeader="true"
    zIndexClass="z-[110]"
    bodyClass="p-6 text-center break-words relative"
    @close="emit('close')"
  >
    <button
      type="button"
      @click="emit('close')"
      class="yui-icon-btn w-8 h-8 absolute top-4 right-4"
      style="background: var(--hover-bg);"
      aria-label="Đóng"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>

    <div
      class="mx-auto mb-4 w-12 h-12 flex items-center justify-center rounded-full"
      style="background: var(--accent-light); color: var(--accent-color);"
    >
      <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    </div>

    <p class="text-[17px] leading-relaxed font-medium" style="color: var(--text-primary);">
      {{ text }}
    </p>
  </BaseModal>
</template>
