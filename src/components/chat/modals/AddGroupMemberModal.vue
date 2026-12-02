<script setup>
import { ref, computed, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import { useFriendshipStore } from '../../../stores/friendshipStore';
import { getFileUrl } from '../../../services/api';
import BaseModal from '../ui/BaseModal.vue';
import SelectionCheckbox from '../ui/SelectionCheckbox.vue';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  conversation: { type: Object, required: true },
});

const emit = defineEmits(['close']);

const chatStore = useChatStore();
const friendshipStore = useFriendshipStore();

const selectedUserIds = ref([]);
const isAdding = ref(false);
const searchQuery = ref('');

watch(
  () => props.isOpen,
  async (open) => {
    if (open) {
      selectedUserIds.value = [];
      searchQuery.value = '';
      await friendshipStore.fetchFriends();
    }
  }
);

const availableFriends = computed(() => {
  const existingIds = new Set((props.conversation?.participants || []).map((p) => Number(p.user_id)));
  const q = searchQuery.value.trim().toLowerCase();
  return (friendshipStore.friends || []).filter((friend) => {
    if (existingIds.has(Number(friend.id))) return false;
    if (!q) return true;
    return (
      (friend.name || '').toLowerCase().includes(q) ||
      (friend.username || '').toLowerCase().includes(q)
    );
  });
});

const toggleSelectUser = (userId) => {
  const idx = selectedUserIds.value.indexOf(userId);
  if (idx === -1) {
    selectedUserIds.value.push(userId);
  } else {
    selectedUserIds.value.splice(idx, 1);
  }
};

const handleConfirm = async () => {
  if (selectedUserIds.value.length === 0 || isAdding.value) return;
  isAdding.value = true;
  try {
    await chatStore.addGroupMembers(props.conversation.id, selectedUserIds.value);
    selectedUserIds.value = [];
    emit('close');
  } catch (error) {
    alert(error.response?.data?.message || 'Không thể thêm thành viên vào nhóm.');
  } finally {
    isAdding.value = false;
  }
};
</script>

<template>
  <BaseModal :isOpen="isOpen" title="Thêm thành viên vào nhóm" bodyClass="p-4 space-y-3" @close="emit('close')">
    <input
      v-model="searchQuery"
      type="text"
      placeholder="Tìm bạn bè theo tên hoặc username..."
      class="yui-input"
    />

    <div v-if="friendshipStore.isLoadingFriends" class="py-6 text-center text-sm" style="color: var(--text-secondary);">
      Đang tải danh sách bạn bè...
    </div>
    <div v-else-if="availableFriends.length === 0" class="py-6 text-center text-sm" style="color: var(--text-secondary);">
      Không còn bạn bè nào ngoài nhóm để thêm.
    </div>
    <div v-else class="space-y-1 max-h-[300px] overflow-y-auto">
      <div
        v-for="friend in availableFriends"
        :key="friend.id"
        @click="toggleSelectUser(friend.id)"
        class="yui-list-item flex items-center p-2 gap-3"
      >
        <SelectionCheckbox :checked="selectedUserIds.includes(friend.id)" />
        <img
          :src="friend.avatar ? getFileUrl(friend.avatar) : `https://ui-avatars.com/api/?name=${friend.name}&background=random`"
          class="w-9 h-9 rounded-full object-cover flex-shrink-0"
        />
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium truncate">{{ friend.name }}</p>
          <p class="text-xs truncate" style="color: var(--text-secondary);">@{{ friend.username }}</p>
        </div>
      </div>
    </div>

    <template #footer>
      <button type="button" @click="emit('close')" class="yui-btn yui-btn-secondary">
        Huỷ
      </button>
      <button
        type="button"
        @click="handleConfirm"
        :disabled="selectedUserIds.length === 0 || isAdding"
        class="yui-btn yui-btn-primary"
      >
        {{ isAdding ? 'Đang thêm...' : `Thêm (${selectedUserIds.length})` }}
      </button>
    </template>
  </BaseModal>
</template>
