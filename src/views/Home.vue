<script setup>
import ChatList from '../components/chat/sidebar/ChatList.vue';
import ChatWindow from '../components/chat/room/ChatWindow.vue';
import BottomNav from '../components/chat/navigation/BottomNav.vue';
import ContactsPlaceholder from '../components/chat/tabs/ContactsPlaceholder.vue';
import ProfileTab from '../components/chat/tabs/ProfileTab.vue';
import TasksTab from '../components/chat/tabs/TasksTab.vue';
import NotificationPanel from '../components/chat/notifications/NotificationPanel.vue';

import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '../stores/auth';
import { useChatStore } from '../stores/chatStore';

const TAB_ORDER = ['messages', 'contacts', 'notifications', 'profile', 'tasks'];

const selectedChatId = ref(null);
const displayedChatId = ref(null);
const currentTab = ref('messages');
const displayedTab = ref('messages');
const profileSection = ref('profile');
const tabTransitionName = ref('tab-slide-left');
let closeChatTimer = null;
let closeTabTimer = null;

const isMobileMainVisible = computed(() => Boolean(selectedChatId.value) || currentTab.value !== 'messages');

const authStore = useAuthStore();
const chatStore = useChatStore();
const route = useRoute();
const router = useRouter();

watch(selectedChatId, (newId, oldId) => {
  if (closeChatTimer) {
    clearTimeout(closeChatTimer);
    closeChatTimer = null;
  }
  if (newId) {
    if (displayedTab.value === 'messages') {
      const conversations = chatStore.conversations || [];
      const newIdx = conversations.findIndex((c) => c.id === newId);
      const oldIdx = oldId ? conversations.findIndex((c) => c.id === oldId) : -1;

      if (oldIdx !== -1 && newIdx !== -1 && newIdx < oldIdx) {
        tabTransitionName.value = 'chat-slide-down';
      } else {
        tabTransitionName.value = 'chat-slide-up';
      }
    }
    displayedChatId.value = newId;
  } else {
    // Giữ ChatWindow hiển thị trong lúc trượt ngang về danh sách (320ms)
    closeChatTimer = setTimeout(() => {
      displayedChatId.value = null;
    }, 320);
  }
});

watch(currentTab, (newTab, oldTab) => {
  if (closeTabTimer) {
    clearTimeout(closeTabTimer);
    closeTabTimer = null;
  }

  const newIdx = TAB_ORDER.indexOf(newTab);
  const oldIdx = TAB_ORDER.indexOf(oldTab);
  tabTransitionName.value = newIdx >= oldIdx ? 'tab-slide-left' : 'tab-slide-right';

  const isNarrowScreen = typeof window !== 'undefined' && window.innerWidth < 768;
  // Trên màn hình hẹp, khi quay về tab Tin nhắn (danh sách), giữ tab cũ hiển thị trong lúc <main> trượt ra phải
  if (isNarrowScreen && newTab === 'messages' && !selectedChatId.value && oldTab !== 'messages') {
    closeTabTimer = setTimeout(() => {
      displayedTab.value = 'messages';
    }, 320);
  } else {
    displayedTab.value = newTab;
  }
});

onBeforeUnmount(() => {
  if (closeChatTimer) clearTimeout(closeChatTimer);
  if (closeTabTimer) clearTimeout(closeTabTimer);
});

watch(() => chatStore.activeConversationId, (newId) => {
  if (newId) {
    selectedChatId.value = newId;
    currentTab.value = 'messages';
    if (route.hash !== '#chat') {
      router.push({ hash: '#chat' });
    }
  } else {
    selectedChatId.value = null;
    if (route.hash === '#chat') {
      router.back();
    }
  }
});

watch(() => route.hash, (newHash) => {
  // 1. Đóng khung chat nếu mất hash #chat
  if (newHash !== '#chat' && chatStore.activeConversationId) {
    chatStore.activeConversationId = null;
  }
  
  // 2. Chuyển tab dựa trên hash
  const validTabs = ['contacts', 'notifications', 'profile', 'tasks'];
  const hashTab = newHash.replace('#', '');

  if (hashTab === 'settings') {
    profileSection.value = 'settings';
    currentTab.value = 'profile';
  } else if (validTabs.includes(hashTab)) {
    if (hashTab === 'profile') profileSection.value = 'profile';
    currentTab.value = hashTab;
  } else if (!newHash || newHash === '#chat') {
    currentTab.value = 'messages';
  }
});

const handleSelectChat = (chatId) => {
  selectedChatId.value = chatId;
  currentTab.value = 'messages';
};

const handleOpenChatFromTask = (chatId) => {
  chatStore.activeConversationId = chatId;
  selectedChatId.value = chatId;
  currentTab.value = 'messages';
};

const handleBackToList = () => {
  selectedChatId.value = null;
  currentTab.value = 'messages';
  if (route.hash) {
    router.back();
  }
};

const handleTabChange = (tabId) => {
  currentTab.value = tabId;
  const targetHash = tabId === 'messages' ? '' : `#${tabId}`;
  if (route.hash !== targetHash) {
    router.push({ hash: targetHash });
  }
};

onMounted(async () => {
  if (!authStore.user) {
    await authStore.fetchUser();
  }
  chatStore.fetchConversations();
});
</script>

<template>
  <div class="flex h-full overflow-hidden font-sans transition-colors duration-300 relative"
       style="background: var(--bg-primary); color: var(--text-primary);">

    <!-- ── Sidebar ── -->
    <aside
      class="mobile-slide-pane flex flex-col h-full flex-shrink-0 w-full md:w-[360px] lg:w-[380px] absolute inset-0 md:relative md:inset-auto z-10"
      :class="isMobileMainVisible
        ? '-translate-x-[28%] opacity-75 pointer-events-none md:translate-x-0 md:opacity-100 md:pointer-events-auto'
        : 'translate-x-0 opacity-100 pointer-events-auto'"
      style="background: var(--bg-secondary); border-right: 1px solid var(--border-color);"
    >
      <!-- Sidebar Header -->
      <div class="yui-glass-header flex items-center justify-between px-5 h-[68px] flex-shrink-0 transition-colors duration-300 relative z-10">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-[11px] flex items-center justify-center shadow-sm transition-colors duration-300"
               style="background: var(--accent-color); box-shadow: 0 3px 10px var(--accent-light);">
            <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
          </div>
          <h1 class="font-display font-bold transition-colors duration-300"
              style="font-size: 21px; letter-spacing: -0.4px; color: var(--text-primary);">
            Tin nhắn
          </h1>
        </div>
        <span class="text-[11px] font-semibold px-2.5 py-1 rounded-full transition-colors duration-300"
              style="background: var(--accent-light); color: var(--accent-color);">
          YuiChat
        </span>
      </div>

      <!-- Chat List fills remaining space -->
      <div class="flex-1 overflow-hidden flex flex-col relative z-0">
        <!-- Pass tab id to ChatList if needed, else it manages its own state -->
        <ChatList @select-chat="handleSelectChat" />
      </div>

      <!-- Bottom Navigation floats in sidebar -->
      <BottomNav :currentTab="currentTab" @change-tab="handleTabChange" />
    </aside>

    <!-- ── Main Area ── -->
    <main
      class="mobile-slide-pane flex-1 flex flex-col overflow-hidden w-full absolute inset-0 md:relative md:inset-auto z-20"
      :class="isMobileMainVisible
        ? 'translate-x-0 opacity-100 pointer-events-auto shadow-[-12px_0_32px_rgba(0,0,0,0.16)] md:shadow-none'
        : 'translate-x-full opacity-95 pointer-events-none md:translate-x-0 md:opacity-100 md:pointer-events-auto'"
      style="background: var(--bg-primary);"
    >
      <div class="relative flex-1 overflow-hidden">
        <Transition :name="tabTransitionName">
          <!-- Chat window -->
          <div
            v-if="displayedTab === 'messages' && displayedChatId"
            :key="`chat-${displayedChatId}`"
            class="absolute inset-0 flex flex-col overflow-hidden"
          >
            <ChatWindow
              :chatId="displayedChatId"
              @back="handleBackToList"
            />
          </div>

          <!-- Other tabs -->
          <div
            v-else-if="displayedTab === 'contacts'"
            key="tab-contacts"
            class="absolute inset-0 flex flex-col overflow-hidden"
          >
            <ContactsPlaceholder @back="handleBackToList" />
          </div>

          <div
            v-else-if="displayedTab === 'notifications'"
            key="tab-notifications"
            class="absolute inset-0 flex flex-col overflow-hidden"
          >
            <NotificationPanel @back="handleBackToList" />
          </div>

          <div
            v-else-if="displayedTab === 'profile'"
            key="tab-profile"
            class="absolute inset-0 flex flex-col overflow-hidden"
          >
            <ProfileTab :initialSection="profileSection" @back="handleBackToList" />
          </div>

          <div
            v-else-if="displayedTab === 'tasks'"
            key="tab-tasks"
            class="absolute inset-0 flex flex-col overflow-hidden"
          >
            <TasksTab @back="handleBackToList" @open-chat="handleOpenChatFromTask" />
          </div>

          <!-- Empty state -->
          <div
            v-else
            key="tab-empty"
            class="hidden md:flex absolute inset-0 flex-col items-center justify-center text-center p-12 transition-colors duration-300"
          >
            <div class="mb-6 rounded-full flex items-center justify-center w-16 h-16"
                 style="background: var(--hover-bg);">
              <svg class="w-8 h-8 transition-colors duration-300" fill="none" stroke="var(--text-secondary)" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h2 class="font-display font-medium mb-2 transition-colors duration-300"
                style="font-size: 22px; letter-spacing: -0.4px; color: var(--text-primary);">
              YuiChat
            </h2>
            <p class="max-w-[240px] transition-colors duration-300"
               style="font-size: 15px; line-height: 1.5; letter-spacing: -0.2px; color: var(--text-secondary);">
              Chọn một cuộc trò chuyện ở bên trái để bắt đầu nhắn tin.
            </p>
          </div>
        </Transition>
      </div>

      <!-- Bottom Navigation for mobile inside main area -->
      <BottomNav 
        v-if="!selectedChatId && displayedTab !== 'messages'" 
        class="md:hidden mt-auto flex-shrink-0 z-50 transition-colors duration-300"
        style="background: var(--bg-primary);"
        :currentTab="currentTab" 
        @change-tab="handleTabChange" 
      />
    </main>

  </div>
</template>

<style scoped>
.mobile-slide-pane {
  transition: transform 0.32s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.32s ease, background-color 0.3s ease;
  will-change: transform, opacity;
}

@media (min-width: 768px) {
  .mobile-slide-pane {
    transition: background-color 0.3s ease;
    will-change: auto;
  }
}

/* Chuyển tab sang phải -> màn hình mới trượt từ phải sang trái */
.tab-slide-left-enter-active,
.tab-slide-left-leave-active,
.tab-slide-right-enter-active,
.tab-slide-right-leave-active {
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.26s ease;
  will-change: transform, opacity;
}

.tab-slide-left-enter-from {
  transform: translateX(100%);
  opacity: 0.7;
}
.tab-slide-left-leave-to {
  transform: translateX(-30%);
  opacity: 0;
}

/* Chuyển tab sang trái -> màn hình mới trượt từ trái sang phải */
.tab-slide-right-enter-from {
  transform: translateX(-100%);
  opacity: 0.7;
}
.tab-slide-right-leave-to {
  transform: translateX(30%);
  opacity: 0;
}

/* Chuyển cuộc hội thoại xuống dưới trong danh sách -> màn hình mới trượt từ dưới lên */
.chat-slide-up-enter-active,
.chat-slide-up-leave-active,
.chat-slide-down-enter-active,
.chat-slide-down-leave-active {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.24s ease;
  will-change: transform, opacity;
}

.chat-slide-up-enter-from {
  transform: translateY(100%);
  opacity: 0.7;
}
.chat-slide-up-leave-to {
  transform: translateY(-28%);
  opacity: 0;
}

/* Chuyển cuộc hội thoại lên trên trong danh sách -> màn hình mới trượt từ trên xuống */
.chat-slide-down-enter-from {
  transform: translateY(-100%);
  opacity: 0.7;
}
.chat-slide-down-leave-to {
  transform: translateY(28%);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .mobile-slide-pane,
  .tab-slide-left-enter-active,
  .tab-slide-left-leave-active,
  .tab-slide-right-enter-active,
  .tab-slide-right-leave-active,
  .chat-slide-up-enter-active,
  .chat-slide-up-leave-active,
  .chat-slide-down-enter-active,
  .chat-slide-down-leave-active {
    transition: none;
  }
}
</style>