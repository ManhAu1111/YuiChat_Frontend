<script setup>
import SelectionCheckbox from './SelectionCheckbox.vue';

defineProps({
  mode: {
    type: String,
    required: true, // 'light' | 'dark' | 'system'
  },
  label: {
    type: String,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select']);
</script>

<template>
  <button
    type="button"
    @click="emit('select', mode)"
    class="group relative flex flex-col items-center p-4 rounded-2xl border-2 transition-all duration-300 text-left w-full overflow-hidden focus:outline-none"
    :style="
      selected
        ? 'border-color: var(--accent-color); background: var(--bg-secondary);'
        : 'border-color: transparent; background: var(--bg-secondary);'
    "
    :class="selected ? 'ring-2 ring-apple-blue/20 shadow-sm' : 'hover:scale-[1.01] hover:shadow-sm'"
  >
    <!-- Mockup preview -->
    <div
      class="w-full h-24 rounded-xl border flex flex-col justify-between p-2.5 mb-3 shadow-sm relative overflow-hidden"
      :class="{
        'bg-white border-black/5': mode === 'light',
        'bg-[#1d1d1f] border-white/5': mode === 'dark',
        'border-black/5': mode === 'system',
      }"
    >
      <template v-if="mode === 'system'">
        <div class="absolute inset-0 bg-white"></div>
        <div class="absolute inset-0 bg-[#1d1d1f]" style="clip-path: polygon(100% 0, 0 100%, 100% 100%);"></div>
      </template>

      <div class="flex items-center gap-1.5 relative z-10">
        <div
          class="w-4 h-4 rounded-full flex items-center justify-center text-[8px] font-bold"
          :class="mode === 'dark' ? 'bg-white/10 text-white/40' : mode === 'system' ? 'bg-black/10 text-black/40' : 'bg-black/5 text-black/40'"
        >
          Y
        </div>
        <div class="w-12 h-2 rounded-full" :class="mode === 'dark' ? 'bg-white/10' : 'bg-black/10'"></div>
      </div>

      <div class="space-y-1.5 w-full relative z-10">
        <div class="h-4 w-3/4 rounded-lg self-start" :class="mode === 'dark' ? 'bg-white/5' : 'bg-black/5'"></div>
        <div
          class="h-4 w-2/3 rounded-lg text-white ml-auto flex items-center justify-end pr-2.5"
          style="background: var(--accent-color);"
        >
          <span class="w-2 h-1 rounded-full bg-white/40 inline-block"></span>
        </div>
      </div>
    </div>

    <!-- Tên & Checkmark -->
    <div class="w-full flex items-center justify-between">
      <span class="text-sm font-medium transition-colors duration-300" style="color: var(--text-primary);">
        {{ label }}
      </span>
      <SelectionCheckbox :checked="selected" size="sm" />
    </div>
  </button>
</template>
