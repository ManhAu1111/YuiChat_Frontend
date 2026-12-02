<script setup>
defineProps({
  loading: { type: Boolean, default: false },
  label: { type: String, required: true },
  loadingText: { type: String, default: 'Đang xử lý...' },
  id: { type: String, default: undefined },
});
</script>

<template>
  <div class="pt-4">
    <button :id="id" type="submit" :disabled="loading" class="apple-btn w-full py-3.5 text-[17px]">
      <span v-if="loading" class="flex items-center justify-center gap-2">
        <svg class="w-4 h-4 animate-spin-smooth" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="white" stroke-width="3" />
          <path class="opacity-75" fill="white" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        {{ loadingText }}
      </span>
      <span v-else>{{ label }}</span>
    </button>
  </div>
</template>
