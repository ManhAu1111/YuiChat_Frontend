<script setup>
import { computed } from 'vue';
import { useNotificationStore } from '../../../stores/notificationStore';
import { useTaskStore } from '../../../stores/taskStore';

const props = defineProps({
  tab: { type: Object, required: true },
  isActive: { type: Boolean, required: true },
});

const emit = defineEmits(['click']);

const notificationStore = useNotificationStore();
const taskStore = useTaskStore();

const badgeCount = computed(() => {
  if (props.tab.id === 'notifications') return notificationStore.unreadCount;
  if (props.tab.id === 'tasks') return taskStore.pendingCount;
  return 0;
});

const hasBadge = computed(() => badgeCount.value > 0);
const badgeDisplay = computed(() => (badgeCount.value > 99 ? '99+' : badgeCount.value));
</script>

<template>
  <button
    :id="`nav-tab-${tab.id}`"
    @click="emit('click')"
    class="relative flex items-center transition-all duration-300 outline-none"
    :class="[
      isActive
        ? 'h-[52px] rounded-[26px] bg-white shadow-sm border border-black/5 dark:border-none dark:bg-white/10 flex-1 pl-1 pr-2 overflow-hidden'
        : 'w-[52px] h-[52px] rounded-full bg-black/10 dark:bg-white/5 flex-shrink-0 justify-center hover:bg-black/15 dark:hover:bg-white/10',
    ]"
  >
    <!-- ACTIVE STATE -->
    <template v-if="isActive">
      <div class="flex-shrink-0 flex items-center justify-center w-[44px] h-[44px] rounded-full bg-[var(--accent-color)] text-white shadow-sm transform transition-transform duration-300">
        <span v-html="tab.icon" class="opacity-90"></span>
      </div>
      <div class="flex-1 flex justify-center items-center overflow-hidden">
        <span class="text-[14px] font-semibold text-[var(--text-primary)] whitespace-nowrap px-1">
          {{ tab.name }}
        </span>
      </div>
    </template>

    <!-- INACTIVE STATE -->
    <template v-else>
      <div class="flex items-center justify-center text-[var(--text-secondary)] transform transition-transform duration-300">
        <span v-html="tab.icon" class="opacity-70"></span>
      </div>
    </template>

    <!-- Badge (Thông báo chưa đọc / Nhiệm vụ chưa xong) -->
    <span
      v-if="hasBadge"
      class="absolute rounded-full text-white font-bold flex items-center justify-center"
      :style="{
        background: tab.id === 'tasks' ? 'var(--accent-color)' : 'var(--danger-color)',
        minWidth: '18px',
        height: '18px',
        fontSize: '10px',
        lineHeight: 1,
        top: '-2px',
        right: '-2px',
        padding: '0 4px',
        zIndex: 10,
        boxShadow: '0 0 0 2px var(--bg-secondary)',
      }"
    >
      {{ badgeDisplay }}
    </span>
  </button>
</template>
