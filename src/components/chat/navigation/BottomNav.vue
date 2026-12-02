<script setup>
import { useProfileStore } from '../../../stores/profileStore';
import BottomNavItem from './BottomNavItem.vue';

defineProps({
  currentTab: { type: String, required: true },
});

const emit = defineEmits(['change-tab']);

const profileStore = useProfileStore();

const tabs = [
  {
    id: 'messages',
    name: 'Tin nhắn',
    icon: `<svg fill="none" class="w-6 h-6" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>`,
  },
  {
    id: 'notifications',
    name: 'Thông báo',
    icon: `<svg fill="none" class="w-6 h-6" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path></svg>`,
  },
  {
    id: 'profile',
    name: 'Tôi',
    icon: `<svg fill="none" class="w-6 h-6" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>`,
  },
  {
    id: 'tasks',
    name: 'Nhiệm vụ',
    icon: `<svg fill="none" class="w-6 h-6" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>`,
  },
];

const changeTab = (tabId) => {
  if (tabId === 'profile') {
    profileStore.clearProfile();
  }
  emit('change-tab', tabId);
};
</script>

<template>
  <nav
    class="absolute bottom-0 left-0 w-full z-20 px-3 pb-6 pt-12 pointer-events-none"
    style="background: linear-gradient(to top, var(--bg-secondary) 25%, transparent 100%); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); -webkit-mask-image: linear-gradient(to top, black 40%, transparent 100%); mask-image: linear-gradient(to top, black 40%, transparent 100%);"
  >
    <div class="flex items-center justify-between w-full max-w-[400px] mx-auto gap-2 pointer-events-auto">
      <BottomNavItem
        v-for="tab in tabs"
        :key="tab.id"
        :tab="tab"
        :isActive="currentTab === tab.id"
        @click="changeTab(tab.id)"
      />
    </div>
  </nav>
</template>
