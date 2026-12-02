<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['update:modelValue', 'toggle']);

const handleClick = () => {
  emit('toggle');
};
</script>

<template>
  <div class="p-4 flex items-center justify-between">
    <div>
      <p class="text-[15px] font-medium transition-colors duration-300" style="color: var(--text-primary);">
        {{ title }}
      </p>
      <p v-if="description" class="text-[13px] transition-colors duration-300" style="letter-spacing: -0.12px; color: var(--text-secondary);">
        {{ description }}
      </p>
    </div>
    <button
      type="button"
      role="switch"
      :aria-checked="modelValue"
      @click="handleClick"
      class="w-11 h-6 rounded-full transition-colors duration-200 p-0.5 flex items-center flex-shrink-0"
      :style="modelValue ? 'background: var(--accent-color);' : 'background: var(--hover-bg);'"
    >
      <div
        class="w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-200"
        :class="modelValue ? 'translate-x-5' : 'translate-x-0'"
      ></div>
    </button>
  </div>
</template>
