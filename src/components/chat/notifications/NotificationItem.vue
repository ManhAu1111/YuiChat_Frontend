<script setup>
import { useFriendshipStore } from '../../../stores/friendshipStore';
import { useNotificationStore } from '../../../stores/notificationStore';
import { getFileUrl } from '../../../services/api';

const props = defineProps({
  noti: { type: Object, required: true },
  /** Compact mode hides the unread dot and tweaks padding for toast usage */
  compact: { type: Boolean, default: false },
});

const emit = defineEmits(['accept', 'decline', 'mark-read']);

const friendshipStore = useFriendshipStore();
const notificationStore = useNotificationStore();

const getAvatar = (noti) => {
  if (noti.type?.includes('GroupAddedNoti')) {
    return noti.data?.adder_avatar
      ? getFileUrl(noti.data.adder_avatar)
      : 'https://ui-avatars.com/api/?name=' + encodeURIComponent(noti.data?.adder_name || 'U') + '&background=f0f0f0';
  }
  return noti.data?.avatar
    ? getFileUrl(noti.data.avatar)
    : 'https://ui-avatars.com/api/?name=' + encodeURIComponent(noti.data?.sender_name || 'U') + '&background=f0f0f0';
};

const handleAccept = async () => {
  const senderId = props.noti.data?.sender_id;
  if (!senderId) return;
  try {
    await friendshipStore.acceptRequest(senderId);
    notificationStore.removeNotification(props.noti.id);
    emit('accept', props.noti);
  } catch (error) {
    console.error('Accept error:', error);
  }
};

const handleDecline = async () => {
  const senderId = props.noti.data?.sender_id;
  if (!senderId) return;
  try {
    await friendshipStore.declineRequest(senderId);
    notificationStore.removeNotification(props.noti.id);
    emit('decline', props.noti);
  } catch (error) {
    console.error('Decline error:', error);
  }
};

const handleClick = () => {
  if (!props.noti.read_at) {
    emit('mark-read', props.noti);
  }
};
</script>

<template>
  <div
    class="yui-surface-subtle flex items-start gap-3 rounded-[14px] transition-all relative cursor-pointer"
    :class="[compact ? 'p-3' : 'p-4']"
    :style="!noti.read_at && !compact ? 'border: 1.5px solid var(--accent-color);' : ''"
    @click="handleClick"
  >
    <!-- Unread dot -->
    <div
      v-if="!noti.read_at && !compact"
      class="absolute top-4 right-4 w-2.5 h-2.5 rounded-full"
      style="background: var(--accent-color);"
    ></div>

    <!-- Avatar -->
    <img
      :src="getAvatar(noti)"
      alt="avatar"
      referrerpolicy="no-referrer"
      class="rounded-full object-cover flex-shrink-0"
      :class="compact ? 'w-9 h-9' : 'w-10 h-10'"
      style="background: var(--hover-bg);"
    />

    <!-- Content -->
    <div class="flex-1 min-w-0" :class="compact ? '' : 'pr-4'">
      <p class="text-sm leading-snug transition-colors duration-300" style="letter-spacing: -0.224px; color: var(--text-primary);">
        <!-- GroupAddedNoti -->
        <template v-if="noti.type?.includes('GroupAddedNoti')">
          <span class="font-semibold">{{ noti.data?.adder_name || 'Ai đó' }}</span>
          <span style="color: var(--text-secondary);">
            đã thêm bạn vào nhóm <strong>{{ noti.data?.conversation_name }}</strong>
          </span>
        </template>
        <!-- FriendRequestNoti / FriendAcceptedNoti / FriendDeclinedNoti -->
        <template v-else>
          <span class="font-semibold">{{ noti.data?.sender_name || 'Ai đó' }}</span>
          <span v-if="noti.type?.includes('FriendRequestNoti')" style="color: var(--text-secondary);">
            đã gửi cho bạn lời mời kết bạn
          </span>
          <span v-else-if="noti.type?.includes('FriendAcceptedNoti')" style="color: var(--text-secondary);">
            đã chấp nhận lời mời kết bạn
          </span>
          <span v-else-if="noti.type?.includes('FriendDeclinedNoti')" style="color: var(--text-secondary);">
            đã từ chối lời mời kết bạn
          </span>
          <template v-else-if="noti.type === 'NewMessageNoti'">
            <span v-if="noti.data?.is_group" class="font-semibold">Nhóm "{{ noti.data?.group_name }}"</span>
            <span v-else class="font-semibold">{{ noti.data?.sender_name || 'Ai đó' }}</span>
            <span style="color: var(--text-secondary);">
              <template v-if="noti.data?.is_group">: {{ noti.data?.actual_sender_name }}: </template>
              <template v-else>: </template>
              <span class="line-clamp-1 break-all">{{ noti.data?.content }}</span>
            </span>
          </template>
          <span v-else style="color: var(--text-secondary);">
            đã gửi một thông báo
          </span>
        </template>
      </p>

      <!-- Friend request action buttons -->
      <div
        class="flex gap-2 mt-3"
        v-if="noti.type?.includes('FriendRequestNoti') && friendshipStore.getStatus(noti.data?.sender_id) === 'pending_received'"
      >
        <button @click.stop="handleAccept" class="yui-btn yui-btn-primary yui-btn-sm">
          Đồng ý
        </button>
        <button @click.stop="handleDecline" class="yui-btn yui-btn-secondary yui-btn-sm">
          Từ chối
        </button>
      </div>
      <div
        v-else-if="noti.type?.includes('FriendRequestNoti')"
        class="mt-2 text-xs transition-colors duration-300"
        style="color: var(--text-tertiary);"
      >
        Đã phản hồi
      </div>
    </div>
  </div>
</template>
