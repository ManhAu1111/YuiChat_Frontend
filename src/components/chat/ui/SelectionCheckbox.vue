<script setup>
import { computed } from 'vue';

const props = defineProps({
  checked: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'md' }, // 'sm' | 'md'
});

const sizeClass = computed(() => (props.size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'));
const iconClass = computed(() => (props.size === 'sm' ? 'w-2.5 h-2.5' : 'w-3 h-3'));
</script>

<template>
  <div
    class="rounded-full border-[1.5px] flex items-center justify-center flex-shrink-0 transition-colors duration-150"
    :class="[sizeClass, disabled ? 'opacity-30' : '']"
    :style="
      checked
        ? 'background: var(--accent-color); border-color: var(--accent-color);'
        : 'border-color: var(--text-tertiary); background: transparent;'
    "
  >
    <svg v-if="checked" :class="iconClass" class="text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
    </svg>
  </div>
</template>
