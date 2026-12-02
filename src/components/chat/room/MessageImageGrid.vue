<script setup>
import { getFileUrl } from '../../../services/api';

defineProps({
  attachments: {
    type: Array,
    default: () => [],
  },
  timeLabel: {
    type: String,
    default: '',
  },
  showTimeOverlay: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['select']);

const getGridClass = (index, total) => {
  if (total === 1) return 'col-span-6';

  let r3 = 0;
  if (total % 3 === 0) {
    r3 = total / 3;
  } else if (total % 3 === 1) {
    r3 = Math.floor(total / 3) - 1;
  } else {
    r3 = Math.floor(total / 3);
  }

  return index < r3 * 3 ? 'col-span-2' : 'col-span-3';
};
</script>

<template>
  <div class="relative">
    <div class="grid grid-cols-6 gap-[2px]">
      <img
        v-for="(att, index) in attachments"
        :key="att.id || index"
        :src="getFileUrl(att.file_url)"
        :alt="att.file_name || 'Ảnh'"
        class="w-full h-full object-cover cursor-zoom-in hover:opacity-95 transition-opacity"
        :class="getGridClass(index, attachments.length)"
        :style="{
          maxHeight: attachments.length === 1 ? '350px' : '200px',
          aspectRatio: attachments.length === 1 ? 'auto' : '1',
        }"
        @click="emit('select', att)"
        loading="lazy"
      />
    </div>
    <div
      v-if="showTimeOverlay"
      class="absolute bottom-2 right-3 px-2 py-1 rounded-[8px] bg-black/40 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
    >
      <span class="text-[10px] text-white font-medium shadow-sm" style="letter-spacing:0;">{{ timeLabel }}</span>
    </div>
  </div>
</template>
