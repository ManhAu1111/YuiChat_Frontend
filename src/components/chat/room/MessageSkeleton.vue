<script setup>
import { useThemeStore } from '../../../stores/themeStore';

const themeStore = useThemeStore();
const widthClasses = ['w-[45%]', 'w-[30%]', 'w-[55%]', 'w-[40%]', 'w-[50%]'];
</script>

<template>
  <div class="space-y-4 animate-pulse">
    <div
      v-for="i in 5"
      :key="i"
      class="flex items-end gap-2"
      :class="i % 2 === 0 ? 'justify-end' : 'justify-start'"
    >
      <div
        v-if="i % 2 !== 0"
        class="w-7 h-7 rounded-full flex-shrink-0"
        :class="themeStore.isDark ? 'bg-white/10' : 'bg-black/10'"
      ></div>

      <div
        class="px-4 py-3 rounded-2xl max-w-[65%]"
        :class="[
          i % 2 === 0
            ? themeStore.isDark ? 'bg-white/10 rounded-br-sm' : 'bg-black/10 rounded-br-sm'
            : themeStore.isDark ? 'bg-white/5 rounded-bl-sm' : 'bg-black/5 rounded-bl-sm',
          widthClasses[i - 1],
        ]"
      >
        <div class="h-3 rounded-full mb-2" :class="themeStore.isDark ? 'bg-white/10' : 'bg-black/10'"></div>
        <div class="h-2 rounded-full w-2/3" :class="themeStore.isDark ? 'bg-white/5' : 'bg-black/5'"></div>
      </div>
    </div>
  </div>
</template>
