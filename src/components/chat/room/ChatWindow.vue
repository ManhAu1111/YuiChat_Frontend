<script setup>
import { watch, nextTick, ref, computed } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import { useChatStore } from '../../../stores/chatStore';
import { useThemeStore } from '../../../stores/themeStore';
import ChatHeader from './ChatHeader.vue';
import ChatInput from './ChatInput.vue';
import MessageBubble from './MessageBubble.vue';
import TypingIndicator from './TypingIndicator.vue';
import GroupInfoPanel from '../info/GroupInfoPanel.vue';
import ForwardModal from '../modals/ForwardModal.vue';

const props = defineProps(['chatId']);
const emit = defineEmits(['back']);

const chatStore = useChatStore();
const authStore = useAuthStore();
const themeStore = useThemeStore();
const messageContainer = ref(null);
const isGroupInfoOpen = ref(false);

const currentConversation = computed(() =>
  chatStore.conversations.find(c => c.id === props.chatId)
);

const targetUser = computed(() => {
  if (!currentConversation.value || !authStore.user) return null;
  
  if (currentConversation.value.is_group) {
    return {
      id: currentConversation.value.id,
      name: currentConversation.value.name,
      avatar: currentConversation.value.avatar,
      is_group: true,
      is_online: false
    };
  }
  
  const participant = currentConversation.value.participants.find(p => p.user_id !== authStore.user.id);
  return participant ? participant.user : null;
});

const getSender = (senderId) => {
  if (!currentConversation.value) return null;
  const participant = currentConversation.value.participants.find(p => p.user_id === senderId);
  return participant ? participant.user : null;
};

const scrollToBottom = async () => {
  await nextTick();
  if (messageContainer.value) {
    messageContainer.value.scrollTop = messageContainer.value.scrollHeight;
  }
};

watch(() => props.chatId, (newId, oldId) => {
  if (newId) {
    chatStore.fetchMessages(newId).then(() => {
      scrollToBottom();
      chatStore.listenForMessages(newId);
    });
  }
}, { immediate: true });

watch(() => chatStore.currentMessages.length, scrollToBottom);

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Group messages: show avatar only for first in consecutive run from same sender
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
  
  if (nextTime - currentTime > 300000) return true; // > 5 minutes
  
  return false;
};

// Selection Mode Logic
const isForwardModalOpen = ref(false);

const handleCancelSelection = () => {
  chatStore.toggleSelectionMode(false);
};

const handleForwardSelected = () => {
  if (chatStore.selectedMessageIds.length === 0) return;
  selectedAttachments.value = []; // clear attachments
  isForwardModalOpen.value = true;
};

const selectedAttachments = ref([]);
const handleForwardAttachment = (attachment) => {
  chatStore.toggleSelectionMode(false); // clear message selection
  selectedAttachments.value = [attachment];
  isForwardModalOpen.value = true;
};

const handleForwardSuccess = () => {
  // Option: show a toast or alert
};

// Edit Message Modal State
const editingMessage = ref(null);
const editContent = ref('');
const isSubmittingEdit = ref(false);
const editError = ref('');

const openEditModal = (msg) => {
  editingMessage.value = msg;
  editContent.value = msg.content || '';
  editError.value = '';
};

const closeEditModal = () => {
  editingMessage.value = null;
  editContent.value = '';
  editError.value = '';
};

const submitEditMessage = async () => {
  if (!editingMessage.value) return;
  const trimmed = editContent.value.trim();
  if (!trimmed) {
    editError.value = 'Nội dung tin nhắn không được để trống.';
    return;
  }
  if (trimmed === (editingMessage.value.content || '').trim()) {
    closeEditModal();
    return;
  }
  isSubmittingEdit.value = true;
  editError.value = '';
  try {
    await chatStore.editMessage(editingMessage.value._id || editingMessage.value.id, trimmed);
    closeEditModal();
  } catch (err) {
    editError.value = err.response?.data?.message || 'Không thể chỉnh sửa tin nhắn. Vui lòng thử lại.';
  } finally {
    isSubmittingEdit.value = false;
  }
};

// Recall Message Modal State
const recallingMessage = ref(null);
const isSubmittingRecall = ref(false);
const recallError = ref('');

const openRecallModal = (msg) => {
  recallingMessage.value = msg;
  recallError.value = '';
};

const closeRecallModal = () => {
  recallingMessage.value = null;
  recallError.value = '';
};

const confirmRecallMessage = async () => {
  if (!recallingMessage.value) return;
  isSubmittingRecall.value = true;
  recallError.value = '';
  try {
    await chatStore.recallMessage(recallingMessage.value._id || recallingMessage.value.id);
    closeRecallModal();
  } catch (err) {
    recallError.value = err.response?.data?.message || 'Không thể thu hồi tin nhắn. Vui lòng thử lại.';
  } finally {
    isSubmittingRecall.value = false;
  }
};

// History / Audit Modal State
const historyModalOpen = ref(false);
const historyLoading = ref(false);
const historyError = ref('');
const historyData = ref(null);

const openHistoryModal = async (msg) => {
  historyModalOpen.value = true;
  historyLoading.value = true;
  historyError.value = '';
  historyData.value = null;
  try {
    historyData.value = await chatStore.fetchMessageHistory(msg._id || msg.id);
  } catch (err) {
    historyError.value = err.response?.data?.message || 'Không thể tải lịch sử tin nhắn.';
  } finally {
    historyLoading.value = false;
  }
};

const closeHistoryModal = () => {
  historyModalOpen.value = false;
  historyData.value = null;
  historyError.value = '';
};

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
</script>

<template>
  <!--
    Apple ChatWindow: white background, #f5f5f7 message area
    Sent bubbles: Apple Blue #0071e3
    Received: #e9e9eb (light gray, no shadow)
  -->
  <div class="flex flex-col h-full transition-colors duration-300 relative"
       style="background: var(--bg-primary);">
    
    <!-- Selection Mode Toolbar (Replaces header visually when active) -->
    <div v-if="chatStore.isSelectionMode" class="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 shadow-sm transition-colors duration-300 backdrop-blur-md"
         style="background: var(--glass-bg); border-bottom: 1px solid var(--glass-border);">
      <div class="flex items-center gap-4">
        <button @click="handleCancelSelection" class="text-sm font-medium" style="color: var(--accent-color);">Hủy</button>
        <span class="font-semibold text-[17px]" style="color: var(--text-primary);">Đã chọn {{ chatStore.selectedMessageIds.length }}</span>
      </div>
      <div class="flex items-center gap-3">
        <button @click="handleForwardSelected" :disabled="chatStore.selectedMessageIds.length === 0" 
                class="w-8 h-8 rounded-full flex items-center justify-center transition-colors disabled:opacity-50"
                style="background: var(--hover-bg); color: var(--text-primary);">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
        </button>
      </div>
    </div>

    <ChatHeader 
      v-else
      :chatId="chatId" 
      :user="targetUser" 
      @back="emit('back')" 
      @open-info="isGroupInfoOpen = true" 
    />

    <!-- Main Content Area (Chat + Sidebar) -->
    <div class="flex flex-1 overflow-hidden">
      <!-- Chat Area -->
      <div class="flex flex-col flex-1 min-w-0">
        <!-- Messages area -->
        <div
          ref="messageContainer"
          class="flex-1 overflow-y-auto px-5 py-6 space-y-1 transition-colors duration-300"
          style="background: var(--bg-primary);"
        >
          <!-- Skeleton loader for messages -->
          <div v-if="chatStore.isLoadingMessages" class="space-y-4 animate-pulse">
            <div v-for="i in 5" :key="i" class="flex items-end gap-2"
                 :class="i % 2 === 0 ? 'justify-end' : 'justify-start'">
              <!-- Received message avatar skeleton -->
              <div v-if="i % 2 !== 0" class="w-7 h-7 rounded-full flex-shrink-0"
                   :class="themeStore.isDark ? 'bg-white/10' : 'bg-black/10'"></div>
              
              <!-- Bubble skeleton -->
              <div class="px-4 py-3 rounded-2xl max-w-[65%]"
                   :class="[
                     i % 2 === 0 
                       ? (themeStore.isDark ? 'bg-white/10 rounded-br-sm' : 'bg-black/10 rounded-br-sm') 
                       : (themeStore.isDark ? 'bg-white/5 rounded-bl-sm' : 'bg-black/5 rounded-bl-sm'),
                     i === 1 ? 'w-[45%]' : i === 2 ? 'w-[30%]' : i === 3 ? 'w-[55%]' : i === 4 ? 'w-[40%]' : 'w-[50%]'
                   ]">
                <div class="h-3 rounded-full mb-2"
                     :class="themeStore.isDark ? 'bg-white/10' : 'bg-black/10'"></div>
                <div class="h-2 rounded-full w-2/3"
                     :class="themeStore.isDark ? 'bg-white/5' : 'bg-black/5'"></div>
              </div>
            </div>
          </div>

          <!-- Empty state -->
          <div v-else-if="chatStore.currentMessages.length === 0"
               class="flex flex-col items-center justify-center h-full text-center py-12">
            <div class="w-14 h-14 rounded-full flex items-center justify-center mb-4 transition-colors duration-300"
                 style="background: var(--hover-bg);">
              <svg class="w-7 h-7 transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                   style="color: var(--text-tertiary);">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4"
                      d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <p class="text-sm font-medium transition-colors duration-300"
               style="letter-spacing: -0.224px; color: var(--text-secondary);">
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
          @forward-attachment="handleForwardAttachment"
          @edit-message="openEditModal"
          @recall-message="openRecallModal"
          @view-history="openHistoryModal"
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

    <!-- Forward Modal -->
    <ForwardModal 
      :isOpen="isForwardModalOpen"
      :messageIds="chatStore.selectedMessageIds"
      :attachments="selectedAttachments"
      @close="isForwardModalOpen = false"
      @forwarded="handleForwardSuccess"
    />

    <!-- Edit Message Modal -->
    <div v-if="editingMessage" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" @click.self="closeEditModal">
      <div class="w-full max-w-md rounded-2xl shadow-xl border p-5" style="background: var(--bg-secondary); border-color: var(--border-color); color: var(--text-primary);">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-base font-semibold">Chỉnh sửa tin nhắn</h3>
          <button @click="closeEditModal" class="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>
        <textarea
          v-model="editContent"
          rows="4"
          class="w-full rounded-xl border p-3 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          style="background: var(--bg-primary); border-color: var(--border-color); color: var(--text-primary);"
          placeholder="Nhập nội dung mới..."
          @keydown.ctrl.enter.prevent="submitEditMessage"
          @keydown.meta.enter.prevent="submitEditMessage"
        ></textarea>
        <p v-if="editError" class="text-xs text-red-500 mt-2">{{ editError }}</p>
        <div class="flex justify-end gap-2 mt-4">
          <button @click="closeEditModal" :disabled="isSubmittingEdit" class="px-4 py-2 rounded-xl text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10">
            Hủy
          </button>
          <button @click="submitEditMessage" :disabled="isSubmittingEdit" class="px-4 py-2 rounded-xl text-sm font-medium text-white disabled:opacity-50" style="background: var(--accent-color);">
            {{ isSubmittingEdit ? 'Đang lưu...' : 'Lưu thay đổi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Recall Message Confirmation Modal -->
    <div v-if="recallingMessage" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" @click.self="closeRecallModal">
      <div class="w-full max-w-sm rounded-2xl shadow-xl border p-5" style="background: var(--bg-secondary); border-color: var(--border-color); color: var(--text-primary);">
        <h3 class="text-base font-semibold mb-2">Thu hồi tin nhắn?</h3>
        <p class="text-sm opacity-75 mb-4">
          Tin nhắn này sẽ bị thu hồi và không còn hiển thị nội dung với mọi người trong cuộc trò chuyện.
        </p>
        <p v-if="recallError" class="text-xs text-red-500 mb-3">{{ recallError }}</p>
        <div class="flex justify-end gap-2">
          <button @click="closeRecallModal" :disabled="isSubmittingRecall" class="px-4 py-2 rounded-xl text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10">
            Hủy
          </button>
          <button @click="confirmRecallMessage" :disabled="isSubmittingRecall" class="px-4 py-2 rounded-xl text-sm font-medium bg-red-500 hover:bg-red-600 text-white disabled:opacity-50">
            {{ isSubmittingRecall ? 'Đang thu hồi...' : 'Thu hồi' }}
          </button>
        </div>
      </div>
    </div>

    <!-- History / Audit Modal -->
    <div v-if="historyModalOpen" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" @click.self="closeHistoryModal">
      <div class="w-full max-w-md rounded-2xl shadow-xl border p-5 max-h-[80vh] flex flex-col" style="background: var(--bg-secondary); border-color: var(--border-color); color: var(--text-primary);">
        <div class="flex items-center justify-between mb-3">
          <h3 class="text-base font-semibold">
            {{ historyData?.is_recalled ? 'Kiểm toán tin nhắn đã thu hồi' : 'Lịch sử chỉnh sửa' }}
          </h3>
          <button @click="closeHistoryModal" class="p-1 rounded-full hover:bg-black/10 dark:hover:bg-white/10">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </div>

        <div v-if="historyLoading" class="py-8 text-center text-sm opacity-70">Đang tải dữ liệu...</div>
        <div v-else-if="historyError" class="py-4 text-sm text-red-500">{{ historyError }}</div>
        <div v-else-if="historyData" class="overflow-y-auto space-y-3 text-sm">
          <div v-if="historyData.is_recalled" class="p-3 rounded-xl border bg-red-500/5 border-red-500/20">
            <div class="text-xs font-semibold text-red-500 mb-1">Nội dung gốc trước khi thu hồi</div>
            <p class="whitespace-pre-wrap break-words">{{ historyData.original_content || '(Không có nội dung văn bản)' }}</p>
            <div v-if="historyData.deleted_at" class="text-[11px] opacity-60 mt-1">
              Thu hồi lúc: {{ formatDateTime(historyData.deleted_at) }}
            </div>
          </div>

          <div v-else class="p-3 rounded-xl border" style="background: var(--bg-primary); border-color: var(--border-color);">
            <div class="text-xs font-semibold opacity-70 mb-1">Nội dung hiện tại</div>
            <p class="whitespace-pre-wrap break-words">{{ historyData.current_content }}</p>
          </div>

          <div v-if="historyData.edit_history && historyData.edit_history.length > 0">
            <div class="text-xs font-semibold opacity-70 mb-2">Các phiên bản trước ({{ historyData.edit_history.length }})</div>
            <div class="space-y-2">
              <div v-for="(item, idx) in historyData.edit_history" :key="idx" class="p-3 rounded-xl border" style="background: var(--bg-primary); border-color: var(--border-color);">
                <p class="whitespace-pre-wrap break-words">{{ item.old_content }}</p>
                <div class="text-[11px] opacity-60 mt-1">
                  Sửa lúc: {{ formatDateTime(item.edited_at) }}
                </div>
              </div>
            </div>
          </div>
          <div v-else class="text-xs opacity-60 text-center py-2">
            {{ historyData.is_recalled ? 'Tin nhắn này chưa từng được chỉnh sửa trước khi thu hồi.' : 'Không có lịch sử chỉnh sửa.' }}
          </div>
        </div>

        <div class="flex justify-end mt-4 pt-2 border-t" style="border-color: var(--border-color);">
          <button @click="closeHistoryModal" class="px-4 py-2 rounded-xl text-sm font-medium hover:bg-black/5 dark:hover:bg-white/10">
            Đóng
          </button>
        </div>
      </div>
    </div>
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
