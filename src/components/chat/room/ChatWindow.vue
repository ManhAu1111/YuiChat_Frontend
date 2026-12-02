<script setup>
import { watch, nextTick, ref, computed, onBeforeUnmount } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import { useChatStore } from '../../../stores/chatStore';
import { useTaskStore } from '../../../stores/taskStore';
import ChatHeader from './ChatHeader.vue';
import ChatInput from './ChatInput.vue';
import ChatSearchBar from './ChatSearchBar.vue';
import MessageBubble from './MessageBubble.vue';
import MessageSkeleton from './MessageSkeleton.vue';
import TypingIndicator from './TypingIndicator.vue';
import GroupInfoPanel from '../info/GroupInfoPanel.vue';
import ForwardModal from '../modals/ForwardModal.vue';
import EditMessageModal from '../modals/EditMessageModal.vue';
import RecallMessageModal from '../modals/RecallMessageModal.vue';
import MessageHistoryModal from '../modals/MessageHistoryModal.vue';

const props = defineProps(['chatId']);
const emit = defineEmits(['back']);

const chatStore = useChatStore();
const authStore = useAuthStore();
const taskStore = useTaskStore();
const messageContainer = ref(null);
const taskToastMsg = ref('');
let taskToastTimer = null;
const searchBarRef = ref(null);
const isGroupInfoOpen = ref(false);

// In-conversation search state
const isSearchOpen = ref(false);
const searchQuery = ref('');
const currentSearchIndex = ref(-1);
const highlightedMessageId = ref(null);
let searchDebounceTimer = null;
let highlightTimer = null;

// Modal states
const isForwardModalOpen = ref(false);
const selectedAttachments = ref([]);
const editingMessage = ref(null);
const recallingMessage = ref(null);
const historyMessage = ref(null);

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  if (highlightTimer) clearTimeout(highlightTimer);
  if (taskToastTimer) clearTimeout(taskToastTimer);
});

const handleCreateTaskFromMessage = (msg) => {
  const created = taskStore.createTaskFromMessage(msg, currentConversation.value);
  if (!created) return;
  taskToastMsg.value = 'Đã lưu tin nhắn vào mục Nhiệm vụ';
  if (taskToastTimer) clearTimeout(taskToastTimer);
  taskToastTimer = setTimeout(() => {
    taskToastMsg.value = '';
  }, 2600);
};

const currentConversation = computed(() =>
  chatStore.conversations.find((c) => c.id === props.chatId)
);

const targetUser = computed(() => {
  if (!currentConversation.value || !authStore.user) return null;

  if (currentConversation.value.is_group) {
    return {
      id: currentConversation.value.id,
      name: currentConversation.value.name,
      avatar: currentConversation.value.avatar,
      is_group: true,
      is_online: false,
    };
  }

  const participant = currentConversation.value.participants.find((p) => p.user_id !== authStore.user.id);
  return participant ? participant.user : null;
});

const getSender = (senderId) => {
  if (!currentConversation.value) return null;
  const participant = currentConversation.value.participants.find((p) => p.user_id === senderId);
  return participant ? participant.user : null;
};

const scrollToBottom = async () => {
  await nextTick();
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
};

const closeSearch = () => {
  isSearchOpen.value = false;
  searchQuery.value = '';
  currentSearchIndex.value = -1;
  highlightedMessageId.value = null;
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  chatStore.clearConversationSearch();
};

watch(
  () => props.chatId,
  (newId) => {
    if (newId) {
      closeSearch();
      chatStore.fetchMessages(newId).then(() => {
        scrollToBottom();
        chatStore.listenForMessages(newId);
      });
    }
  },
  { immediate: true }
);

watch(() => chatStore.currentMessages.length, scrollToBottom);

const shouldShowAvatar = (idx) => {
  const msgs = chatStore.currentMessages;
  if (idx === 0) return true;
  return msgs[idx].sender_id !== msgs[idx - 1].sender_id;
};

const isLastInSequence = (idx) => {
  const msgs = chatStore.currentMessages;
  if (idx === msgs.length - 1) return true;

  const currentMsg = msgs[idx];
  const nextMsg = msgs[idx + 1];

  if (currentMsg.sender_id !== nextMsg.sender_id) return true;

  const currentTime = new Date(currentMsg.created_at).getTime();
  const nextTime = new Date(nextMsg.created_at).getTime();

  return nextTime - currentTime > 300000; // > 5 minutes
};

// Selection & Forward
const handleCancelSelection = () => {
  chatStore.toggleSelectionMode(false);
};

const handleForwardSelected = () => {
  if (chatStore.selectedMessageIds.length === 0) return;
  selectedAttachments.value = [];
  isForwardModalOpen.value = true;
};

const handleForwardAttachment = (attachment) => {
  chatStore.toggleSelectionMode(false);
  selectedAttachments.value = [attachment];
  isForwardModalOpen.value = true;
};

const handleForwardSuccess = () => {};

// Search handlers
const toggleSearch = () => {
  if (isSearchOpen.value) {
    closeSearch();
  } else {
    isSearchOpen.value = true;
    nextTick(() => searchBarRef.value?.focus());
  }
};

const handleSearchInput = () => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
  const q = searchQuery.value.trim();
  if (!q) {
    currentSearchIndex.value = -1;
    highlightedMessageId.value = null;
    chatStore.clearConversationSearch();
    return;
  }
  searchDebounceTimer = setTimeout(async () => {
    const results = await chatStore.searchConversationMessages(props.chatId, q);
    if (results.length > 0) {
      jumpToSearchResult(0);
    } else {
      currentSearchIndex.value = -1;
    }
  }, 300);
};

const jumpToSearchResult = (index) => {
  const results = chatStore.conversationSearchResults;
  if (!results.length) return;
  const wrappedIndex = (index + results.length) % results.length;
  currentSearchIndex.value = wrappedIndex;
  const target = results[wrappedIndex];
  scrollToMessage(String(target._id || target.id));
};

const scrollToMessage = (msgId) => {
  highlightedMessageId.value = msgId;
  if (highlightTimer) clearTimeout(highlightTimer);
  highlightTimer = setTimeout(() => {
    if (highlightedMessageId.value === msgId) {
      highlightedMessageId.value = null;
    }
  }, 2200);

  nextTick(() => {
    const el = document.getElementById(`msg-${msgId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
};
</script>

<template>
  <div
    class="flex flex-col h-full transition-colors duration-300 relative"
    style="background: var(--bg-primary);"
  >
    <!-- Selection Mode Toolbar -->
    <div
      v-if="chatStore.isSelectionMode"
      class="yui-glass-header absolute top-0 left-0 right-0 z-20 h-[68px] flex items-center justify-between px-4 shadow-sm transition-colors duration-300"
    >
      <div class="flex items-center gap-4">
        <button @click="handleCancelSelection" class="text-sm font-medium" style="color: var(--accent-color);">Hủy</button>
        <span class="font-semibold text-[17px]" style="color: var(--text-primary);">
          Đã chọn {{ chatStore.selectedMessageIds.length }}
        </span>
      </div>
      <div class="flex items-center gap-3">
        <button
          @click="handleForwardSelected"
          :disabled="chatStore.selectedMessageIds.length === 0"
          class="yui-icon-btn w-9 h-9"
          style="background: var(--hover-bg); color: var(--text-primary);"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </button>
      </div>
    </div>

    <ChatHeader
      v-else
      :chatId="chatId"
      :user="targetUser"
      :isSearchOpen="isSearchOpen"
      @back="emit('back')"
      @open-info="isGroupInfoOpen = true"
      @toggle-search="toggleSearch"
    />

    <!-- Inline Search Bar trong cuộc hội thoại -->
    <ChatSearchBar
      v-if="isSearchOpen"
      ref="searchBarRef"
      v-model="searchQuery"
      :isSearching="chatStore.isSearchingMessages"
      :results="chatStore.conversationSearchResults"
      :currentIndex="currentSearchIndex"
      @input="handleSearchInput"
      @jump="jumpToSearchResult"
      @close="closeSearch"
    />

    <!-- Main Content Area (Chat + Sidebar) -->
    <div class="flex flex-1 overflow-hidden">
      <div class="flex flex-col flex-1 min-w-0">
        <!-- Messages area -->
        <div
          ref="messageContainer"
          class="flex-1 overflow-y-auto px-5 py-6 space-y-1 transition-colors duration-300"
          style="background: var(--bg-primary);"
        >
          <MessageSkeleton v-if="chatStore.isLoadingMessages" />

          <!-- Empty state -->
          <div
            v-else-if="chatStore.currentMessages.length === 0"
            class="flex flex-col items-center justify-center h-full text-center py-12"
          >
            <div
              class="w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors duration-300"
              style="background: var(--hover-bg);"
            >
              <svg class="w-7 h-7 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" style="color: var(--text-tertiary);">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.4"
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <p class="text-sm font-medium transition-colors duration-300" style="letter-spacing: -0.224px; color: var(--text-secondary);">
              Hãy bắt đầu cuộc trò chuyện!
            </p>
          </div>

          <!-- Message bubbles -->
          <TransitionGroup name="bubble" tag="div" class="space-y-1">
            <MessageBubble
              v-for="(msg, idx) in chatStore.currentMessages"
              :key="msg._id || msg.id"
              :msg="msg"
              :isMine="msg.sender_id === authStore.user?.id"
              :sender="getSender(msg.sender_id)"
              :showAvatar="shouldShowAvatar(idx)"
              :participants="currentConversation?.participants || []"
              :isGroup="currentConversation?.is_group || false"
              :showTimeAndStatus="isLastInSequence(idx)"
              :isHighlighted="highlightedMessageId === String(msg._id || msg.id)"
              :searchKeyword="isSearchOpen ? searchQuery : ''"
              @forward-attachment="handleForwardAttachment"
              @edit-message="editingMessage = $event"
              @recall-message="recallingMessage = $event"
              @view-history="historyMessage = $event"
              @create-task="handleCreateTaskFromMessage"
            />
          </TransitionGroup>

          <!-- Typing Indicators -->
          <TransitionGroup name="fade" tag="div">
            <div v-if="chatStore.typingUsers[chatId]?.length > 0" class="mt-2 pl-2">
              <TypingIndicator
                v-for="user in chatStore.typingUsers[chatId]"
                :key="user.id"
                :user="user"
              />
            </div>
          </TransitionGroup>
        </div>

        <ChatInput :conversationId="chatId" />
      </div>

      <GroupInfoPanel
        v-if="isGroupInfoOpen && currentConversation?.is_group"
        :conversation="currentConversation"
        @close="isGroupInfoOpen = false"
      />
    </div>

    <!-- Modals -->
    <ForwardModal
      :isOpen="isForwardModalOpen"
      :messageIds="chatStore.selectedMessageIds"
      :attachments="selectedAttachments"
      @close="isForwardModalOpen = false"
      @forwarded="handleForwardSuccess"
    />

    <EditMessageModal
      :message="editingMessage"
      @close="editingMessage = null"
    />

    <RecallMessageModal
      :message="recallingMessage"
      @close="recallingMessage = null"
    />

    <MessageHistoryModal
      :message="historyMessage"
      @close="historyMessage = null"
    />

    <!-- Quick Toast when saving message as task -->
    <Transition name="yui-pop">
      <div
        v-if="taskToastMsg"
        class="yui-popover fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2"
        style="border-color: var(--accent-color); color: var(--accent-color);"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7" />
        </svg>
        <span>{{ taskToastMsg }}</span>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.bubble-enter-active {
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}
.bubble-enter-from {
  opacity: 0;
  transform: translateY(6px) scale(0.96);
}
</style>
