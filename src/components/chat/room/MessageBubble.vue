<script setup>
import { ref, computed, onBeforeUnmount } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import { useChatStore } from '../../../stores/chatStore';
import FileCard from '../media/FileCard.vue';
import ImageLightbox from '../media/ImageLightbox.vue';
import MessageStatusIcon from './MessageStatusIcon.vue';
import ReadReceipts from './ReadReceipts.vue';
import MessageReactions from './MessageReactions.vue';
import MessageReactionPicker from './MessageReactionPicker.vue';
import MessageContextMenu from './MessageContextMenu.vue';
import MessageImageGrid from './MessageImageGrid.vue';
import SelectionCheckbox from '../ui/SelectionCheckbox.vue';
import { getFileUrl } from '../../../services/api';
import { parseJumboEmoji } from '../../../constants/emojiData';

const props = defineProps({
  msg: { type: Object, required: true },
  isMine: { type: Boolean, default: false },
  sender: { type: Object, default: null },
  showAvatar: { type: Boolean, default: true },
  participants: { type: Array, default: () => [] },
  isGroup: { type: Boolean, default: false },
  showTimeAndStatus: { type: Boolean, default: true },
  isHighlighted: { type: Boolean, default: false },
  searchKeyword: { type: String, default: '' },
});

const emit = defineEmits(['forward-attachment', 'edit-message', 'recall-message', 'view-history', 'create-task']);

const authStore = useAuthStore();
const chatStore = useChatStore();

const isMenuOpen = ref(false);
const isReactionPickerOpen = ref(false);
const showTouchActionsInPicker = ref(false);
const pickerPosition = ref({ top: 0, left: 0, origin: 'bottom center' });
const menuPosition = ref({ top: 0, left: 0, origin: 'bottom right' });
const activeAttachment = ref(null);
let longPressTimer = null;
let touchStartCoords = { x: 0, y: 0 };

onBeforeUnmount(() => {
  if (longPressTimer) clearTimeout(longPressTimer);
});

const isRecalled = computed(() => Boolean(props.msg.is_recalled || props.msg.deleted_at));

const isTempMsg = computed(() => {
  const msgId = props.msg._id || props.msg.id;
  return !msgId || String(msgId).startsWith('temp_');
});

const isSelectable = computed(() => {
  if (isRecalled.value) return false;
  if (!chatStore.isSelectionMode) return false;
  if (!chatStore.validSequenceMessageIds) return true;
  return chatStore.validSequenceMessageIds.includes(String(props.msg._id || props.msg.id));
});

const isSelected = computed(() =>
  chatStore.selectedMessageIds.includes(props.msg._id || props.msg.id)
);

const myRole = computed(() => {
  const p = props.participants.find((p) => Number(p.user_id) === Number(authStore.user?.id));
  return p?.role || 'member';
});

const targetSenderRole = computed(() => {
  const p = props.participants.find((p) => Number(p.user_id) === Number(props.msg.sender_id));
  return p?.role || 'member';
});

const canEdit = computed(() =>
  !isRecalled.value && !isTempMsg.value && props.isMine && props.msg.type === 'text'
);

const canRecall = computed(() => {
  if (isRecalled.value || isTempMsg.value) return false;
  if (props.isMine) return true;
  if (!props.isGroup) return false;
  if (myRole.value === 'admin') return true;
  if (myRole.value === 'sub_admin' && targetSenderRole.value === 'member') return true;
  return false;
});

const canViewHistory = computed(() => {
  if (isTempMsg.value) return false;
  if (!isRecalled.value) return (props.msg.edit_count || 0) > 0;
  if (!props.isGroup) return false;
  return (
    myRole.value === 'admin' ||
    (myRole.value === 'sub_admin' && (props.isMine || targetSenderRole.value === 'member'))
  );
});

const canCreateTask = computed(() =>
  !isRecalled.value && !isTempMsg.value && props.msg.type === 'text' && Boolean(props.msg.content?.trim())
);

const hasMenuActions = computed(() => canCreateTask.value || canEdit.value || canRecall.value || canViewHistory.value);

const attachments = computed(() => props.msg.attachments || []);

const isImage = computed(() =>
  props.msg.type === 'image' ||
  (attachments.value.length > 0 && attachments.value[0].file_type?.startsWith('image/'))
);

const isFile = computed(() =>
  props.msg.type === 'file' ||
  (attachments.value.length > 0 && !attachments.value[0].file_type?.startsWith('image/'))
);

const isSticker = computed(() => !isRecalled.value && props.msg.type === 'sticker');

const jumboInfo = computed(() => {
  if (isRecalled.value || props.msg.type !== 'text') {
    return { isJumbo: false, count: 0, sticker: null };
  }
  return parseJumboEmoji(props.msg.content);
});

const formatTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const avatarUrl = computed(() => {
  const name = props.sender?.name || 'U';
  return props.sender?.avatar
    ? getFileUrl(props.sender.avatar)
    : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=56`;
});

const messageStatus = computed(() => {
  if (!props.isMine) return null;
  if (props.msg.status === 'sending') return 'sending';
  if (props.msg.status === 'failed') return 'failed';

  const msgId = props.msg._id || props.msg.id;
  if (!msgId || String(msgId).startsWith('temp_')) return 'sending';

  if (!props.isGroup) {
    const otherP = props.participants.find((p) => p.user_id !== authStore.user?.id);
    if (otherP) {
      if (otherP.last_read_message_id && msgId <= otherP.last_read_message_id) return 'read';
      if (otherP.last_delivered_message_id && msgId <= otherP.last_delivered_message_id) return 'delivered';
    }
    return 'sent';
  }
  return 'sent';
});

const highlightedTextParts = computed(() => {
  const content = props.msg.content || '';
  const kw = (props.searchKeyword || '').trim();
  if (!kw) return [{ text: content, match: false }];

  const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  return content
    .split(regex)
    .filter((p) => p.length > 0)
    .map((part) => ({
      text: part,
      match: part.toLowerCase() === kw.toLowerCase(),
    }));
});

const groupedReactions = computed(() => {
  const list = Array.isArray(props.msg.reactions) ? props.msg.reactions : [];
  if (!list.length) return [];
  const myId = Number(authStore.user?.id);
  const map = new Map();

  for (const r of list) {
    if (!r?.emoji) continue;
    if (!map.has(r.emoji)) {
      map.set(r.emoji, { emoji: r.emoji, count: 0, reactedByMe: false, users: [] });
    }
    const entry = map.get(r.emoji);
    entry.count += 1;
    const isMe = Number(r.user_id) === myId;
    if (isMe) entry.reactedByMe = true;
    entry.users.push(isMe ? 'Bạn' : r.user_name || 'Thành viên');
  }

  return Array.from(map.values());
});

const myReactionEmoji = computed(() => {
  const list = Array.isArray(props.msg.reactions) ? props.msg.reactions : [];
  const myId = Number(authStore.user?.id);
  const mine = list.find((r) => Number(r.user_id) === myId);
  return mine?.emoji || null;
});

const handleForward = () => {
  if (isRecalled.value) return;
  chatStore.toggleSelectionMode(true);
  chatStore.toggleMessageSelection(props.msg._id || props.msg.id);
};

const handleBubbleClick = () => {
  if (chatStore.isSelectionMode && isSelectable.value) {
    chatStore.toggleMessageSelection(props.msg._id || props.msg.id);
  }
};

const openReactionPicker = (eventOrEl, includeTouchActions = false) => {
  if (isRecalled.value || isTempMsg.value) return;
  isMenuOpen.value = false;
  showTouchActionsInPicker.value = includeTouchActions;

  const targetEl = eventOrEl?.currentTarget || eventOrEl;
  const rect = targetEl?.getBoundingClientRect ? targetEl.getBoundingClientRect() : null;

  const pickerWidth = 272;
  const pickerHeight = includeTouchActions ? 112 : 54;

  let left = rect ? rect.left + rect.width / 2 - pickerWidth / 2 : window.innerWidth / 2 - pickerWidth / 2;
  left = Math.max(12, Math.min(left, window.innerWidth - pickerWidth - 12));

  let top = rect ? rect.top - pickerHeight - 8 : 120;
  let originY = 'bottom';
  if (top < 12) {
    top = rect ? Math.min(rect.bottom + 8, window.innerHeight - pickerHeight - 12) : 12;
    originY = 'top';
  }

  pickerPosition.value = { top, left, origin: `${originY} center` };
  isReactionPickerOpen.value = true;
};

const openMoreMenu = (event) => {
  isReactionPickerOpen.value = false;
  const rect = event?.currentTarget?.getBoundingClientRect ? event.currentTarget.getBoundingClientRect() : null;
  const menuWidth = 184;
  const menuHeight = 140;

  let left = rect ? (props.isMine ? rect.right - menuWidth : rect.left) : 16;
  left = Math.max(12, Math.min(left, window.innerWidth - menuWidth - 12));

  let top = rect ? rect.top - menuHeight - 6 : 100;
  let originY = 'bottom';
  if (top < 12) {
    top = rect ? rect.bottom + 6 : 12;
    originY = 'top';
  }

  menuPosition.value = {
    top,
    left,
    origin: `${originY} ${props.isMine ? 'right' : 'left'}`,
  };
  isMenuOpen.value = true;
};

const closeAllPopovers = () => {
  isReactionPickerOpen.value = false;
  isMenuOpen.value = false;
  showTouchActionsInPicker.value = false;
};

const handleTouchStart = (e) => {
  if (chatStore.isSelectionMode || isTempMsg.value) return;
  if (!e.touches || e.touches.length !== 1) return;
  const touch = e.touches[0];
  touchStartCoords = { x: touch.clientX, y: touch.clientY };
  const anchorEl = e.currentTarget;

  if (longPressTimer) clearTimeout(longPressTimer);
  longPressTimer = setTimeout(() => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
    if (!isRecalled.value) {
      openReactionPicker(anchorEl, true);
    } else if (hasMenuActions.value) {
      openMoreMenu({ currentTarget: anchorEl });
    }
  }, 380);
};

const handleTouchMove = (e) => {
  if (!longPressTimer || !e.touches || !e.touches[0]) return;
  const dx = Math.abs(e.touches[0].clientX - touchStartCoords.x);
  const dy = Math.abs(e.touches[0].clientY - touchStartCoords.y);
  if (dx > 10 || dy > 10) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
};

const cancelLongPress = () => {
  if (longPressTimer) {
    clearTimeout(longPressTimer);
    longPressTimer = null;
  }
};

const handleReact = async (emoji) => {
  if (isRecalled.value || isTempMsg.value) return;
  closeAllPopovers();
  try {
    await chatStore.reactToMessage(props.msg._id || props.msg.id, emoji);
  } catch (_) {}
};
</script>

<template>
  <div
    :id="'msg-' + (msg._id || msg.id)"
    class="flex items-end gap-2 relative group transition-all duration-300 rounded-2xl"
    :class="[
      isMine ? 'justify-end' : 'justify-start',
      chatStore.isSelectionMode ? 'cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 p-1 rounded-xl transition-colors' : '',
      isHighlighted ? 'ring-2 ring-amber-400 bg-amber-400/15 p-1' : '',
    ]"
    @click="handleBubbleClick"
    :style="chatStore.isSelectionMode && !isSelectable ? 'opacity: 0.5; pointer-events: none;' : ''"
  >
    <!-- Selection Checkbox -->
    <div v-if="chatStore.isSelectionMode" class="flex-shrink-0 mr-1" :class="isMine ? 'order-first' : ''">
      <SelectionCheckbox :checked="isSelected" :disabled="!isSelectable" />
    </div>

    <!-- Avatar phía nhận -->
    <div v-if="!isMine" class="w-8 flex-shrink-0 flex justify-center mb-0.5" :class="chatStore.isSelectionMode ? 'ml-2' : ''">
      <img
        v-if="showAvatar"
        :src="avatarUrl"
        referrerpolicy="no-referrer"
        class="w-8 h-8 rounded-full object-cover transition-colors duration-300"
        style="background: var(--hover-bg);"
        :alt="sender?.name"
      />
      <div v-else class="w-8 h-8"></div>
    </div>

    <!-- Wrapper cho Bubble và Mini Avatars -->
    <div class="flex flex-col gap-1 max-w-[75%]" :class="[isMine ? 'items-end' : 'items-start', chatStore.isSelectionMode && isMine ? 'mr-2' : '']">
      <!-- Forwarded Indicator -->
      <div
        v-if="!isRecalled && msg.metadata?.is_forwarded"
        class="flex items-center gap-1 text-[11px] opacity-80 mb-[-2px] px-1 font-medium"
        :style="isMine ? 'color: var(--accent-color);' : 'color: var(--text-secondary);'"
      >
        <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
        <span>tin nhắn chuyển tiếp</span>
      </div>

      <!-- Bubble chứa nội dung -->
      <div
        class="relative overflow-hidden select-text"
        @touchstart.passive="handleTouchStart"
        @touchmove.passive="handleTouchMove"
        @touchend="cancelLongPress"
        @touchcancel="cancelLongPress"
        :class="[
          jumboInfo.isJumbo || isSticker ? 'bubble-jumbo' : isMine ? 'bubble-sent' : 'bubble-received',
          isRecalled ? 'opacity-65' : '',
        ]"
        :style="[
          'letter-spacing:-0.2px; line-height:1.47; transition: background 0.3s, color 0.3s;',
          msg.is_sending ? 'opacity:0.65;' : '',
        ]"
      >
        <!-- TYPE: RECALLED -->
        <template v-if="isRecalled">
          <div class="px-4 py-2.5 text-[14px] italic flex items-center gap-1.5">
            <svg class="w-4 h-4 opacity-75 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
            <span>Tin nhắn đã được thu hồi</span>
            <button
              v-if="canViewHistory"
              @click.stop="emit('view-history', msg)"
              class="ml-1.5 text-[11px] underline not-italic opacity-80 hover:opacity-100"
              title="Kiểm toán nội dung gốc"
            >
              Xem gốc
            </button>
          </div>
        </template>

        <!-- TYPE: STICKER -->
        <template v-else-if="isSticker">
          <div class="py-1 px-1 flex flex-col" :class="isMine ? 'items-end' : 'items-start'">
            <img
              :src="getFileUrl(msg.metadata?.sticker_url || '')"
              :alt="msg.metadata?.alt || 'Sticker'"
              class="w-32 h-32 sm:w-36 sm:h-36 object-contain select-none transition-transform duration-200 hover:scale-105 drop-shadow-sm"
              loading="lazy"
            />
            <div
              v-if="showTimeAndStatus"
              class="flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full text-[10px]"
              style="background: var(--bg-secondary); color: var(--text-secondary); border: 1px solid var(--border-color);"
            >
              <span class="font-medium">{{ formatTime(msg.created_at) }}</span>
              <MessageStatusIcon v-if="isMine && !isGroup" :status="messageStatus" />
            </div>
          </div>
        </template>

        <!-- TYPE: JUMBO EMOJI / STICKER SVG -->
        <template v-else-if="msg.type === 'text' && jumboInfo.isJumbo">
          <div class="py-1 px-1 flex flex-col" :class="isMine ? 'items-end' : 'items-start'">
            <div
              v-if="jumboInfo.sticker"
              class="w-28 h-28 sm:w-32 sm:h-32 select-none transition-transform duration-200 hover:scale-105 drop-shadow-md"
              v-html="jumboInfo.sticker.svg"
              :title="jumboInfo.sticker.name"
            ></div>
            <div
              v-else
              class="select-none leading-none py-1 transition-transform duration-200 hover:scale-105"
              :class="jumboInfo.count === 1 ? 'text-[56px]' : 'text-[42px] tracking-wide'"
            >
              {{ msg.content }}
            </div>

            <div
              v-if="showTimeAndStatus || msg.edit_count > 0"
              class="flex items-center gap-1.5 mt-1 px-2 py-0.5 rounded-full text-[10px]"
              style="background: var(--bg-secondary); color: var(--text-secondary); border: 1px solid var(--border-color);"
            >
              <button
                v-if="msg.edit_count > 0"
                @click.stop="emit('view-history', msg)"
                class="text-[10px] opacity-80 hover:opacity-100 underline font-medium"
              >
                Đã chỉnh sửa
              </button>
              <span v-if="showTimeAndStatus" class="font-medium">{{ formatTime(msg.created_at) }}</span>
              <MessageStatusIcon v-if="showTimeAndStatus && isMine && !isGroup" :status="messageStatus" />
            </div>
          </div>
        </template>

        <!-- TYPE: TEXT -->
        <template v-else-if="msg.type === 'text'">
          <div class="px-4 py-2.5 text-[15px]">
            <p class="whitespace-pre-wrap break-words">
              <template v-for="(part, pIdx) in highlightedTextParts" :key="pIdx">
                <mark v-if="part.match" class="bg-amber-300 text-black px-0.5 rounded">{{ part.text }}</mark>
                <span v-else>{{ part.text }}</span>
              </template>
            </p>
            <div v-if="showTimeAndStatus || msg.edit_count > 0" class="flex justify-end mt-1 items-center gap-1.5">
              <button
                v-if="msg.edit_count > 0"
                @click.stop="emit('view-history', msg)"
                class="text-[10px] opacity-75 hover:opacity-100 underline font-medium"
                style="letter-spacing:0;"
                title="Xem lịch sử chỉnh sửa"
              >
                Đã chỉnh sửa
              </button>
              <span v-if="showTimeAndStatus" class="text-[10px] opacity-60 font-medium" style="letter-spacing:0;">{{ formatTime(msg.created_at) }}</span>
              <MessageStatusIcon v-if="showTimeAndStatus && isMine && !isGroup" :status="messageStatus" />
            </div>
          </div>
        </template>

        <!-- TYPE: IMAGE -->
        <template v-else-if="isImage">
          <div class="relative group h-full flex flex-col">
            <MessageImageGrid
              :attachments="attachments"
              :timeLabel="formatTime(msg.created_at)"
              :showTimeOverlay="!msg.content && showTimeAndStatus"
              @select="activeAttachment = $event"
            />
            <div v-if="msg.content" class="px-4 py-2.5 text-[15px]">
              <p class="whitespace-pre-wrap break-words">{{ msg.content }}</p>
              <div v-if="showTimeAndStatus" class="flex justify-end mt-1 items-center gap-1">
                <span class="text-[10px] opacity-60 font-medium" style="letter-spacing:0;">{{ formatTime(msg.created_at) }}</span>
                <MessageStatusIcon v-if="isMine && !isGroup" :status="messageStatus" />
              </div>
            </div>
          </div>
        </template>

        <!-- TYPE: FILE -->
        <template v-else-if="isFile">
          <div class="px-4 py-2.5 text-[15px]">
            <div class="flex flex-col gap-2">
              <FileCard
                v-for="(att, idx) in attachments"
                :key="att.id || idx"
                :attachment="att"
                @forward="emit('forward-attachment', att)"
              />
            </div>
            <p v-if="msg.content" class="mt-2 text-[14px] whitespace-pre-wrap break-words">{{ msg.content }}</p>
            <div v-if="showTimeAndStatus" class="flex justify-end mt-1.5 items-center gap-1">
              <span class="text-[10px] opacity-60 font-medium" style="letter-spacing:0;">{{ formatTime(msg.created_at) }}</span>
              <MessageStatusIcon v-if="isMine && !isGroup" :status="messageStatus" />
            </div>
          </div>
        </template>

        <!-- FALLBACK -->
        <template v-else>
          <div class="px-4 py-2.5 text-[15px]">
            <p class="whitespace-pre-wrap break-words">{{ msg.content }}</p>
            <div v-if="showTimeAndStatus" class="flex justify-end mt-1 items-center gap-1">
              <span class="text-[10px] opacity-60 font-medium" style="letter-spacing:0;">{{ formatTime(msg.created_at) }}</span>
              <MessageStatusIcon v-if="isMine && !isGroup" :status="messageStatus" />
            </div>
          </div>
        </template>
      </div>

      <!-- Reaction Pills -->
      <MessageReactions
        v-if="!isRecalled"
        :reactions="groupedReactions"
        :isMine="isMine"
        @react="handleReact"
      />

      <!-- Mini avatars for read receipts -->
      <ReadReceipts :msg="msg" :isMine="isMine" :participants="participants" />
    </div>

    <!-- Quick Action Buttons -->
    <div
      v-if="!chatStore.isSelectionMode && (!isRecalled || hasMenuActions)"
      class="relative flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity self-center flex-shrink-0"
      :class="[isMine ? 'order-first mr-1' : 'ml-1', isMenuOpen || isReactionPickerOpen ? '!opacity-100' : '']"
    >
      <button
        v-if="!isRecalled && !isTempMsg"
        type="button"
        @click.stop="isReactionPickerOpen ? closeAllPopovers() : openReactionPicker($event, false)"
        class="yui-icon-btn w-7 h-7"
        style="background: var(--hover-bg);"
        title="Thả cảm xúc"
        aria-label="Thả cảm xúc"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      </button>

      <button
        v-if="!isRecalled"
        @click.stop="handleForward"
        class="yui-icon-btn w-7 h-7"
        style="background: var(--hover-bg);"
        title="Chuyển tiếp"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>

      <button
        v-if="hasMenuActions"
        type="button"
        @click.stop="isMenuOpen ? closeAllPopovers() : openMoreMenu($event)"
        class="yui-icon-btn w-7 h-7"
        style="background: var(--hover-bg);"
        title="Tùy chọn tin nhắn"
      >
        <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="5" r="2" />
          <circle cx="12" cy="12" r="2" />
          <circle cx="12" cy="19" r="2" />
        </svg>
      </button>
    </div>

    <!-- Floating Reaction Picker -->
    <MessageReactionPicker
      :isOpen="isReactionPickerOpen"
      :position="pickerPosition"
      :myReactionEmoji="myReactionEmoji"
      :showTouchActions="showTouchActionsInPicker"
      :canCreateTask="canCreateTask"
      :canEdit="canEdit"
      :canViewHistory="canViewHistory"
      :canRecall="canRecall"
      @close="closeAllPopovers"
      @react="handleReact"
      @forward="handleForward"
      @create-task="emit('create-task', msg)"
      @edit="emit('edit-message', msg)"
      @view-history="emit('view-history', msg)"
      @recall="emit('recall-message', msg)"
    />

    <!-- Floating More Actions Menu -->
    <MessageContextMenu
      :isOpen="isMenuOpen"
      :position="menuPosition"
      :isRecalled="isRecalled"
      :canCreateTask="canCreateTask"
      :canEdit="canEdit"
      :canViewHistory="canViewHistory"
      :canRecall="canRecall"
      @close="closeAllPopovers"
      @create-task="emit('create-task', msg)"
      @edit="emit('edit-message', msg)"
      @view-history="emit('view-history', msg)"
      @recall="emit('recall-message', msg)"
    />

    <!-- Lightbox xem ảnh -->
    <ImageLightbox
      v-if="activeAttachment"
      :attachment="activeAttachment"
      @close="activeAttachment = null"
      @forward="emit('forward-attachment', activeAttachment); activeAttachment = null"
    />
  </div>
</template>
