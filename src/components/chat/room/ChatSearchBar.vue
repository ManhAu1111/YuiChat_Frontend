<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  isSearching: { type: Boolean, default: false },
  results: { type: Array, default: () => [] },
  currentIndex: { type: Number, default: -1 },
  autoFocus: { type: Boolean, default: true },
});

const emit = defineEmits(['update:modelValue', 'input', 'jump', 'close']);

const searchInputRef = ref(null);

watch(
  () => props.autoFocus,
  (val) => {
    if (val) {
      nextTick(() => searchInputRef.value?.focus());
    }
  },
  { immediate: true }
);

const focus = () => {
  nextTick(() => searchInputRef.value?.focus());
};

defineExpose({ focus });

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const onInput = (e) => {
  emit('update:modelValue', e.target.value);
  emit('input', e.target.value);
};
</script>

<template>
  <div
    class="px-4 py-2.5 border-b flex flex-col gap-2 z-10 transition-colors duration-200"
    style="background: var(--bg-secondary); border-color: var(--border-color);"
  >
    <div class="flex items-center gap-2">
      <div
        class="flex-1 flex items-center gap-2 px-3 py-1.5 rounded-xl border"
        style="background: var(--bg-primary); border-color: var(--border-color);"
      >
        <svg class="w-4 h-4 opacity-50 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref="searchInputRef"
          :value="modelValue"
          @input="onInput"
          @keydown.enter.prevent="emit('jump', currentIndex + 1)"
          @keydown.escape="emit('close')"
          type="text"
          placeholder="Tìm kiếm tin nhắn trong cuộc trò chuyện..."
          class="w-full bg-transparent text-sm outline-none"
          style="color: var(--text-primary);"
        />
        <span v-if="isSearching" class="text-[11px] opacity-60 flex-shrink-0">Đang tìm...</span>
        <span
          v-else-if="modelValue.trim()"
          class="text-[11px] font-medium opacity-70 flex-shrink-0"
          style="color: var(--text-secondary);"
        >
          {{ results.length > 0 ? `${currentIndex + 1}/${results.length}` : '0 kết quả' }}
        </span>
      </div>

      <!-- Nút điều hướng kết quả Trước / Sau -->
      <button
        @click="emit('jump', currentIndex - 1)"
        :disabled="results.length === 0"
        class="yui-icon-btn w-8 h-8 border"
        style="border-color: var(--border-color);"
        title="Kết quả trước"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
        </svg>
      </button>
      <button
        @click="emit('jump', currentIndex + 1)"
        :disabled="results.length === 0"
        class="yui-icon-btn w-8 h-8 border"
        style="border-color: var(--border-color);"
        title="Kết quả tiếp theo"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      <button @click="emit('close')" class="yui-btn yui-btn-ghost yui-btn-sm">
        Đóng
      </button>
    </div>

    <!-- Danh sách kết quả xem nhanh (tối đa cao 160px) -->
    <div
      v-if="modelValue.trim() && results.length > 0"
      class="max-h-40 overflow-y-auto rounded-xl border divide-y"
      style="background: var(--bg-primary); border-color: var(--border-color);"
    >
      <button
        v-for="(item, idx) in results"
        :key="item._id || item.id"
        @click="emit('jump', idx)"
        class="yui-list-item w-full px-3 py-2 text-left flex items-center justify-between gap-2 text-xs rounded-none"
        :class="{ 'yui-list-item-selected': idx === currentIndex }"
      >
        <div class="min-w-0 flex-1">
          <span class="font-semibold mr-1.5" style="color: var(--accent-color);">{{ item.sender?.name || 'Thành viên' }}:</span>
          <span class="truncate opacity-90" style="color: var(--text-primary);">{{ item.content }}</span>
        </div>
        <span class="text-[10px] opacity-55 flex-shrink-0" style="color: var(--text-secondary);">
          {{ formatTime(item.created_at) }}
        </span>
      </button>
    </div>
  </div>
</template>
