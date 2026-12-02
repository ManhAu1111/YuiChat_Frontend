<script setup>
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  accentLogo: { type: Boolean, default: false },
});
</script>

<template>
  <div class="text-center md:text-left mb-10">
    <div
      class="md:hidden inline-flex items-center justify-center w-16 h-16 rounded-[20px] mb-6 shadow-xl"
      :class="accentLogo ? '' : 'bg-[#1d1d1f] border border-white/10'"
      :style="accentLogo ? 'background: var(--accent-color); box-shadow: 0 8px 24px var(--accent-light);' : ''"
    >
      <svg class="w-8 h-8 text-white" fill="none" stroke="currentColor" :stroke-width="accentLogo ? 1.8 : 1.5" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </svg>
    </div>
    <h2 class="font-display text-white font-semibold mb-2 text-3xl tracking-tight transition-all duration-300">
      {{ title }}
    </h2>
    <p v-if="subtitle" class="text-[15px] font-light text-white/50 transition-all duration-300">
      {{ subtitle }}
    </p>
  </div>
</template>
