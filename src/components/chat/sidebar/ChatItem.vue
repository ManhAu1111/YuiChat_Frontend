<script setup>
import { computed, ref } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import { useChatStore } from '../../../stores/chatStore';
import UserAvatar from '../ui/UserAvatar.vue';
import GroupAvatar from '../ui/GroupAvatar.vue';
import ChatItemOptionsPopover from './ChatItemOptionsPopover.vue';

const props = defineProps({
  chat: { type: Object, required: true },
  selected: { type: Boolean, default: false },
});

const emit = defineEmits(['select']);

const authStore = useAuthStore();
const chatStore = useChatStore();

const showOptionsModal = ref(false);
const menuPosition = ref({ top: 0, left: 0, origin: 'top left' });

const targetUser = computed(() => {
  if (!props.chat?.participants) return null;
  if (props.chat.is_group) return { name: props.chat.name, avatar: props.chat.avatar, is_online: false };
  if (!authStore.user?.id) return null;
  const participant = props.chat.participants.find((p) => p.user_id !== authStore.user.id);
  return participant ? participant.user : null;
});

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  if (diff < 60000) return 'Vừa xong';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}p`;
  if (diff < 86400000) return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

const lastMessageText = computed(() => {
  const msg = props.chat.last_message;
  if (!msg) return 'Hãy bắt đầu cuộc hội thoại...';

  const isMine = msg.sender_id === authStore.user?.id;
  let senderName = '';

  if (isMine) {
    senderName = 'Bạn';
  } else {
    if (msg.sender?.name) {
      senderName = msg.sender.name;
    } else {
      const p = props.chat.participants?.find((p) => p.user_id === msg.sender_id);
      senderName = p?.user?.name || 'Người dùng';
    }
    const nameParts = senderName.split(' ');
    senderName = nameParts[nameParts.length - 1];
  }

  if (msg.is_recalled || msg.deleted_at) {
    return `${senderName} đã thu hồi một tin nhắn`;
  }

  const hasAttachments = msg.attachments && msg.attachments.length > 0;
  const isImage = msg.type === 'image' || (hasAttachments && msg.attachments[0].file_type?.startsWith('image/'));
  const isFile = msg.type === 'file' || (hasAttachments && !msg.attachments[0].file_type?.startsWith('image/'));

  if (isImage || isFile) {
    let count = 1;
    if (msg.metadata?.file_count) {
      count = msg.metadata.file_count;
    } else if (msg.attachments?.length) {
      count = msg.attachments.length;
    }
    const typeText = isImage ? 'ảnh' : 'tệp';
    return `${senderName} đã gửi ${count} ${typeText}`;
  }

  const content = msg.content || '';
  if (isMine) return `Bạn: ${content}`;
  return props.chat.is_group ? `${senderName}: ${content}` : content;
});

const typingUsers = computed(() => chatStore.typingUsers[props.chat.id] || []);
const isSomeoneTyping = computed(() => typingUsers.value.length > 0);

const typingStatusText = computed(() => {
  if (typingUsers.value.length === 1) {
    const nameParts = typingUsers.value[0].name.split(' ');
    return `${nameParts[nameParts.length - 1]} đang soạn tin...`;
  } else if (typingUsers.value.length > 1) {
    return `${typingUsers.value.length} người đang soạn tin...`;
  }
  return '';
});

const isMutedNow = computed(() => {
  if (!props.chat?.is_muted) return false;
  if (!props.chat?.muted_until) return true;
  return new Date(props.chat.muted_until).getTime() > Date.now();
});

const mutedUntilLabel = computed(() => {
  if (!isMutedNow.value) return '';
  if (!props.chat?.muted_until) return 'Cho đến khi bật lại';
  return (
    'Đến ' +
    new Date(props.chat.muted_until).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    })
  );
});

const openOptionsModal = (event) => {
  const menuWidth = 264;
  const estimatedHeight = 250;
  let anchorX = 16;
  let anchorY = 100;

  if (event?.type === 'contextmenu' && typeof event.clientX === 'number') {
    anchorX = event.clientX;
    anchorY = event.clientY;
  } else if (event?.currentTarget?.getBoundingClientRect) {
    const rect = event.currentTarget.getBoundingClientRect();
    anchorX = rect.right - 8;
    anchorY = rect.bottom + 6;
  }

  let left = anchorX;
  let originX = 'left';
  if (left + menuWidth > window.innerWidth - 12) {
    left = Math.max(12, anchorX - menuWidth);
    originX = 'right';
  }

  let top = anchorY;
  let originY = 'top';
  if (top + estimatedHeight > window.innerHeight - 12) {
    top = Math.max(12, anchorY - estimatedHeight);
    originY = 'bottom';
  }

  menuPosition.value = { top, left, origin: `${originY} ${originX}` };
  showOptionsModal.value = true;
};
</script>

<template>
  <button
    @click="emit('select', chat.id)"
    @contextmenu.prevent="openOptionsModal"
    class="yui-list-item w-full flex items-center gap-3 px-3 py-2.5 text-left relative rounded-2xl group"
    :class="{ 'selected yui-list-item-selected': selected }"
    :data-selected="selected"
  >
    <!-- Avatar with online dot -->
    <GroupAvatar v-if="chat.is_group" :chat="chat" sizeClass="w-12 h-12" />
    <UserAvatar v-else :user="targetUser" sizeClass="w-12 h-12" onlineDotClass="w-3 h-3 border-2" />

    <!-- Info -->
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between mb-0.5">
        <h3
          class="text-[15px] font-semibold truncate transition-colors duration-300 flex items-center gap-1"
          style="letter-spacing: -0.3px; color: var(--text-primary);"
        >
          <span v-if="chat.is_pinned" class="text-[12px] flex-shrink-0" style="color: var(--accent-color);" title="Đã ghim">📌</span>
          <span v-if="isMutedNow" class="text-[12px] flex-shrink-0 opacity-75" :title="`Đã tắt thông báo (${mutedUntilLabel})`">🔕</span>
          <span class="truncate">{{ targetUser?.name || 'Đang tải...' }}</span>
        </h3>
        <div class="flex items-center gap-1 flex-shrink-0 ml-2">
          <span
            @click.stop="openOptionsModal"
            role="button"
            class="yui-icon-btn w-6 h-6 opacity-0 group-hover:opacity-100"
            :class="showOptionsModal ? '!opacity-100' : ''"
            title="Tùy chọn cuộc hội thoại"
            aria-label="Tùy chọn cuộc hội thoại"
          >
            <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5" r="1.8" />
              <circle cx="12" cy="12" r="1.8" />
              <circle cx="12" cy="19" r="1.8" />
            </svg>
          </span>
          <span
            class="text-[11px] transition-colors duration-300"
            style="letter-spacing: -0.1px;"
            :style="selected ? 'color: var(--accent-color);' : 'color: var(--text-secondary);'"
          >
            {{ formatTime(chat.last_message?.created_at || chat.updated_at) }}
          </span>
        </div>
      </div>
      <div class="flex items-center justify-between">
        <p
          v-if="isSomeoneTyping"
          class="text-[13px] truncate font-medium text-green-500 dark:text-green-400"
          style="letter-spacing: -0.2px;"
        >
          {{ typingStatusText }}
        </p>
        <p
          v-else
          class="text-[13px] truncate transition-colors duration-300"
          style="letter-spacing: -0.2px;"
          :style="chat.unread > 0 ? 'color: var(--text-primary); font-weight: 500;' : 'color: var(--text-secondary);'"
        >
          {{ lastMessageText }}
        </p>
        <span
          v-if="chat.unread > 0"
          class="flex-shrink-0 ml-2 flex items-center justify-center text-white text-[11px] font-semibold rounded-full min-w-[20px] h-[20px] px-1.5"
          style="background: var(--accent-color);"
        >
          {{ chat.unread > 9 ? '9+' : chat.unread }}
        </span>
      </div>
    </div>
  </button>

  <ChatItemOptionsPopover
    :isOpen="showOptionsModal"
    :chat="chat"
    :title="targetUser?.name || 'Cuộc hội thoại'"
    :isMutedNow="isMutedNow"
    :mutedUntilLabel="mutedUntilLabel"
    :position="menuPosition"
    @close="showOptionsModal = false"
    @select="emit('select', $event)"
  />
</template>
