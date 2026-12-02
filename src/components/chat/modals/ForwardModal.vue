<script setup>
import { ref, computed } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import { useAuthStore } from '../../../stores/auth';
import { getFileUrl } from '../../../services/api';
import BaseModal from '../ui/BaseModal.vue';
import SelectionCheckbox from '../ui/SelectionCheckbox.vue';

const props = defineProps({
  isOpen: { type: Boolean, required: true },
  messageIds: { type: Array, default: () => [] },
  attachments: { type: Array, default: () => [] },
});

const emit = defineEmits(['close', 'forwarded']);

const chatStore = useChatStore();
const authStore = useAuthStore();

const searchQuery = ref('');
const selectedConversationIds = ref([]);
const additionalText = ref('');
const isSubmitting = ref(false);

const getConversationName = (conv) => {
  if (conv.is_group) return conv.name || 'Nhóm';
  const otherParticipant = conv.participants?.find((p) => p.user_id !== authStore.user?.id);
  return otherParticipant?.user?.name || 'Người dùng';
};

const getConversationAvatarUrl = (conv) => {
  if (conv.is_group) {
    if (conv.avatar) return getFileUrl(conv.avatar);
    const name = conv.name || 'Nhóm';
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
  }
  const otherParticipant = conv.participants?.find((p) => p.user_id !== authStore.user?.id);
  if (otherParticipant?.user?.avatar) return getFileUrl(otherParticipant.user.avatar);
  const name = otherParticipant?.user?.name || 'U';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
};

const filteredConversations = computed(() => {
  if (!searchQuery.value) return chatStore.conversations;
  const lowerQuery = searchQuery.value.toLowerCase();
  return chatStore.conversations.filter((c) => getConversationName(c).toLowerCase().includes(lowerQuery));
});

const toggleSelection = (id) => {
  const index = selectedConversationIds.value.indexOf(id);
  if (index === -1) {
    selectedConversationIds.value.push(id);
  } else {
    selectedConversationIds.value.splice(index, 1);
  }
};

const closeModal = () => {
  selectedConversationIds.value = [];
  additionalText.value = '';
  searchQuery.value = '';
  emit('close');
};

const handleForward = async () => {
  if (selectedConversationIds.value.length === 0) return;

  isSubmitting.value = true;
  try {
    const payload = {
      target_conversation_ids: selectedConversationIds.value,
      additional_text: additionalText.value || null,
    };

    if (props.messageIds && props.messageIds.length > 0) {
      payload.message_ids = props.messageIds;
    } else if (props.attachments && props.attachments.length > 0) {
      payload.attachments = props.attachments;
    }

    await chatStore.forwardMessages(payload);
    emit('forwarded');
    closeModal();
  } catch (error) {
    console.error('Forward error:', error);
    alert('Có lỗi xảy ra khi chuyển tiếp tin nhắn.');
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <BaseModal :isOpen="isOpen" title="Chuyển tiếp tin nhắn" bodyClass="p-4 flex flex-col gap-3" @close="closeModal">
    <!-- Search -->
    <div class="relative">
      <svg
        class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        style="color: var(--text-tertiary);"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
      <input v-model="searchQuery" type="text" placeholder="Tìm kiếm người nhận..." class="yui-input pl-10" />
    </div>

    <!-- Conversation list -->
    <div class="overflow-y-auto max-h-[260px] space-y-1 pr-1">
      <div
        v-for="conv in filteredConversations"
        :key="conv.id"
        class="yui-list-item flex items-center justify-between p-2"
        @click="toggleSelection(conv.id)"
      >
        <div class="flex items-center gap-3 min-w-0">
          <img :src="getConversationAvatarUrl(conv)" class="w-10 h-10 rounded-full object-cover flex-shrink-0" />
          <span class="text-[15px] font-medium truncate">{{ getConversationName(conv) }}</span>
        </div>
        <SelectionCheckbox :checked="selectedConversationIds.includes(conv.id)" />
      </div>
    </div>

    <!-- Additional Note -->
    <input
      v-model="additionalText"
      type="text"
      placeholder="Thêm tin nhắn (tuỳ chọn)..."
      class="yui-input"
    />

    <template #footer>
      <button type="button" @click="closeModal" class="yui-btn yui-btn-secondary">
        Huỷ
      </button>
      <button
        type="button"
        @click="handleForward"
        :disabled="selectedConversationIds.length === 0 || isSubmitting"
        class="yui-btn yui-btn-primary"
      >
        <svg v-if="isSubmitting" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span>Gửi đi ({{ selectedConversationIds.length }})</span>
      </button>
    </template>
  </BaseModal>
</template>
