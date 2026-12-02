<script setup>
import AppearanceSettingsSection from '../ui/AppearanceSettingsSection.vue';

const emit = defineEmits(['back']);
</script>

<template>
  <div class="yui-surface relative flex flex-col h-full overflow-y-auto transition-colors duration-300 select-none">
    <button
      class="yui-icon-btn md:hidden absolute top-4 left-4 w-9 h-9 z-10"
      style="background: var(--hover-bg);"
      @click="emit('back')"
      aria-label="Quay lại"
    >
      <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
      </svg>
    </button>

    <div class="px-8 pt-14 pb-10 max-w-2xl mx-auto w-full">
      <div class="flex items-center gap-3 mb-2">
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center transition-colors duration-300"
          style="background: var(--accent-light); color: var(--accent-color);"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1.8"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>
        <h2
          class="font-display font-semibold transition-colors duration-300"
          style="font-size: 28px; line-height: 1.14; letter-spacing: 0.196px; color: var(--text-primary);"
        >
          Giao diện & Hiển thị
        </h2>
      </div>
      <p class="text-[15px] transition-colors duration-300 mb-8" style="letter-spacing: -0.224px; color: var(--text-secondary);">
        Tùy chỉnh cách YuiChat hiển thị trên thiết bị của bạn.
      </p>

      <AppearanceSettingsSection />
    </div>
  </div>
</template>
