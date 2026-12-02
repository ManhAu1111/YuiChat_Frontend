<script setup>
import { ref, computed, onMounted } from 'vue';
import { useFriendshipStore } from '../../../stores/friendshipStore';
import { useChatStore } from '../../../stores/chatStore';
import { getFileUrl } from '../../../services/api';
import BaseModal from '../ui/BaseModal.vue';
import SelectionCheckbox from '../ui/SelectionCheckbox.vue';

const emit = defineEmits(['close', 'created']);
const friendshipStore = useFriendshipStore();
const chatStore = useChatStore();

const groupName = ref('');
const selectedUserIds = ref([]);
const isLoading = ref(false);

onMounted(() => {
  friendshipStore.fetchFriends();
});

const isFormValid = computed(() => selectedUserIds.value.length > 0);

const toggleUser = (userId) => {
  const index = selectedUserIds.value.indexOf(userId);
  if (index === -1) {
    selectedUserIds.value.push(userId);
  } else {
    selectedUserIds.value.splice(index, 1);
  }
};

const handleCreateGroup = async () => {
  if (!isFormValid.value || isLoading.value) return;

  isLoading.value = true;
  try {
    const conversation = await chatStore.createGroupConversation(groupName.value, selectedUserIds.value);
    emit('created', conversation.id);
    emit('close');
  } catch (error) {
    console.error('Lỗi khi tạo nhóm:', error);
    alert('Không thể tạo nhóm. Vui lòng thử lại.');
  } finally {
    isLoading.value = false;
  }
};
</script>

<template>
  <BaseModal :isOpen="true" title="Tạo nhóm mới" @close="emit('close')">
    <!-- Group Name -->
    <div class="mb-5">
      <label class="yui-label text-[13px]">Tên nhóm (Tuỳ chọn)</label>
      <input
        v-model="groupName"
        type="text"
        placeholder="Ví dụ: Gia đình, Nhóm học tập..."
        class="yui-input"
      />
    </div>

    <!-- Friends List -->
    <div>
      <label class="yui-label text-[13px] mb-2">
        Chọn thành viên ({{ selectedUserIds.length }})
      </label>

      <div v-if="friendshipStore.isLoadingFriends" class="space-y-1 mt-2 animate-pulse">
        <div v-for="i in 4" :key="i" class="flex items-center p-2 rounded-xl">
          <div class="w-5 h-5 rounded-full border-2 mr-3" style="border-color: var(--border-color); background: var(--hover-bg);"></div>
          <div class="w-10 h-10 rounded-full mr-3" style="background: var(--hover-bg);"></div>
          <div class="flex-1 space-y-2">
            <div class="h-3 rounded-full" style="background: var(--hover-bg);" :class="i % 2 === 0 ? 'w-2/5' : 'w-1/3'"></div>
            <div class="h-2 rounded-full w-1/4" style="background: var(--glass-border);"></div>
          </div>
        </div>
      </div>

      <div v-else-if="friendshipStore.friends.length === 0" class="text-center py-4 text-sm" style="color: var(--text-secondary);">
        Bạn chưa có bạn bè nào.
      </div>

      <div v-else class="space-y-1 mt-2">
        <div
          v-for="friend in friendshipStore.friends"
          :key="friend.id"
          @click="toggleUser(friend.id)"
          class="yui-list-item flex items-center p-2 gap-3"
        >
          <SelectionCheckbox :checked="selectedUserIds.includes(friend.id)" />
          <img
            :src="friend.avatar ? getFileUrl(friend.avatar) : `https://ui-avatars.com/api/?name=${friend.name}&background=random`"
            class="w-10 h-10 rounded-full object-cover flex-shrink-0"
          />
          <div class="flex-1 min-w-0">
            <p class="text-[15px] font-medium truncate" style="letter-spacing: -0.2px;">{{ friend.name }}</p>
            <p class="text-[13px] truncate" style="color: var(--text-secondary);">@{{ friend.username }}</p>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <button type="button" @click="emit('close')" class="yui-btn yui-btn-secondary">
        Huỷ
      </button>
      <button
        type="button"
        @click="handleCreateGroup"
        :disabled="!isFormValid || isLoading"
        class="yui-btn yui-btn-primary"
      >
        <svg v-if="isLoading" class="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        Tạo nhóm
      </button>
    </template>
  </BaseModal>
</template>
