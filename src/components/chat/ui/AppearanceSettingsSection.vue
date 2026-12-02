<script setup>
import { computed } from 'vue';
import { useThemeStore } from '../../../stores/themeStore';
import ThemeModeCard from './ThemeModeCard.vue';
import ToggleSwitch from './ToggleSwitch.vue';

const themeStore = useThemeStore();

const options = [
  {
    id: 'light',
    label: 'Sáng',
    description: 'Giao diện nền trắng sáng sủa, rõ ràng.',
  },
  {
    id: 'dark',
    label: 'Tối',
    description: 'Giao diện tối giúp dịu mắt trong môi trường thiếu sáng.',
  },
  {
    id: 'system',
    label: 'Hệ thống',
    description: 'Tự động điều chỉnh theo cài đặt của hệ điều hành.',
  },
];

const colorThemes = [
  { id: 'matcha', label: 'Matcha', color: '#10b981' },
  { id: 'amethyst', label: 'Amethyst', color: '#8b5cf6' },
  { id: 'sunset', label: 'Sunset', color: '#f43f5e' },
  { id: 'blue', label: 'Mặc định', color: '#0071e3' },
];

const currentOption = computed(() => options.find((o) => o.id === themeStore.mode));
</script>

<template>
  <div class="w-full space-y-8 select-none">
    <!-- Phần chọn giao diện (Mode) -->
    <div class="space-y-4">
      <h3 class="text-xs font-semibold uppercase tracking-wider transition-colors duration-300" style="color: var(--text-tertiary);">
        Chế độ nền
      </h3>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ThemeModeCard
          v-for="opt in options"
          :key="opt.id"
          :mode="opt.id"
          :label="opt.label"
          :selected="themeStore.mode === opt.id"
          @select="themeStore.setMode($event)"
        />
      </div>

      <!-- Khung thông tin mô tả chi tiết lựa chọn hiện tại -->
      <div class="mt-4 p-4 rounded-xl transition-colors duration-300 flex items-start gap-3" style="background: var(--bg-secondary);">
        <svg
          class="w-5 h-5 flex-shrink-0 mt-0.5 transition-colors duration-300"
          style="color: var(--accent-color);"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div>
          <p class="text-[15px] font-medium transition-colors duration-300" style="color: var(--text-primary);">
            {{ currentOption?.label }}
          </p>
          <p class="text-[13px] mt-0.5 transition-colors duration-300" style="letter-spacing: -0.12px; color: var(--text-secondary);">
            {{ currentOption?.description }}
          </p>
        </div>
      </div>
    </div>

    <!-- Phần chọn Màu chủ đạo (Color Theme) -->
    <div class="space-y-4">
      <h3 class="text-xs font-semibold uppercase tracking-wider transition-colors duration-300" style="color: var(--text-tertiary);">
        Màu chủ đạo
      </h3>

      <div class="flex gap-4">
        <button
          v-for="colorTheme in colorThemes"
          :key="colorTheme.id"
          type="button"
          @click="themeStore.setColorTheme(colorTheme.id)"
          class="w-12 h-12 rounded-full border-2 transition-all duration-300 flex items-center justify-center focus:outline-none hover:scale-110 shadow-sm"
          :style="
            themeStore.colorTheme === colorTheme.id
              ? `background: ${colorTheme.color}; border-color: ${colorTheme.color};`
              : `background: ${colorTheme.color}; border-color: transparent;`
          "
          :title="colorTheme.label"
        >
          <svg v-if="themeStore.colorTheme === colorTheme.id" class="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>
    </div>

    <!-- Các mục cài đặt hiển thị phụ -->
    <div class="space-y-4">
      <h3 class="text-xs font-semibold uppercase tracking-wider transition-colors duration-300" style="color: var(--text-tertiary);">
        Tùy chọn khác
      </h3>

      <div
        class="rounded-2xl transition-colors duration-300 overflow-hidden divide-y"
        style="background: var(--bg-secondary); border: 1px solid var(--border-color); divide-color: var(--border-color);"
      >
        <ToggleSwitch
          :modelValue="themeStore.reduceMotion"
          title="Giảm chuyển động"
          description="Tắt các hiệu ứng hoạt ảnh động để tối ưu hiệu suất."
          @toggle="themeStore.toggleReduceMotion()"
        />
        <ToggleSwitch
          :modelValue="themeStore.highContrast"
          title="Chế độ tương phản cao"
          description="Làm đậm màu viền và văn bản để dễ đọc hơn."
          @toggle="themeStore.toggleHighContrast()"
        />
      </div>
    </div>
  </div>
</template>
