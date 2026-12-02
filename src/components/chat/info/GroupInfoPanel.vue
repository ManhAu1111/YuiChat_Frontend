<script setup>
import { computed, ref } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import { useChatStore } from '../../../stores/chatStore';
import { getFileUrl } from '../../../services/api';
import GroupMemberItem from './GroupMemberItem.vue';
import AddGroupMemberModal from '../modals/AddGroupMemberModal.vue';

const props = defineProps(['conversation']);
const emit = defineEmits(['close']);

const authStore = useAuthStore();
const chatStore = useChatStore();

const isRemoving = ref(false);
const isEditing = ref(false);
const editName = ref('');
const avatarFile = ref(null);
const avatarPreview = ref(null);
const fileInput = ref(null);
const isUpdating = ref(false);
const showAddMemberModal = ref(false);

const currentUserRole = computed(() => {
  const participant = props.conversation?.participants.find((p) => Number(p.user_id) === Number(authStore.user?.id));
  return participant?.role || 'member';
});

const isAdmin = computed(() => currentUserRole.value === 'admin');
const isSubAdmin = computed(() => currentUserRole.value === 'sub_admin');
const canManageGroup = computed(() => isAdmin.value || isSubAdmin.value);

const getMembers = computed(() => {
  if (!props.conversation) return [];
  return [...props.conversation.participants].sort((a, b) => {
    const roleRank = { admin: 1, sub_admin: 2, member: 3 };
    const rankA = roleRank[a.role] || 3;
    const rankB = roleRank[b.role] || 3;
    if (rankA !== rankB) return rankA - rankB;
    return (a.user?.name || '').localeCompare(b.user?.name || '');
  });
});

const canRemove = (participant) => {
  if (Number(participant.user?.id || participant.user_id) === Number(authStore.user?.id)) return false;
  if (isAdmin.value) return true;
  if (isSubAdmin.value && participant.role === 'member') return true;
  return false;
};

const handleRemoveMember = async (userId) => {
  if (!confirm('Bạn có chắc chắn muốn xoá thành viên này khỏi nhóm?')) return;
  isRemoving.value = true;
  try {
    await chatStore.removeGroupMember(props.conversation.id, userId);
  } catch (error) {
    alert('Không thể xoá thành viên. Vui lòng thử lại.');
  } finally {
    isRemoving.value = false;
  }
};

const handleToggleSubAdmin = async (participant) => {
  const newRole = participant.role === 'sub_admin' ? 'member' : 'sub_admin';
  const actionText = newRole === 'sub_admin' ? 'bổ nhiệm làm Phó nhóm' : 'hạ về Thành viên';
  if (!confirm(`Bạn có chắc muốn ${actionText} cho ${participant.user.name}?`)) return;
  try {
    await chatStore.updateGroupMemberRole(props.conversation.id, participant.user.id, newRole);
  } catch (error) {
    alert('Không thể cập nhật quyền thành viên.');
  }
};

const handleTransferAdmin = async (participant) => {
  if (!confirm(`Bạn có chắc muốn chuyển quyền Trưởng nhóm cho ${participant.user.name}? Bạn sẽ tự động trở thành Phó nhóm.`)) return;
  try {
    await chatStore.updateGroupMemberRole(props.conversation.id, participant.user.id, 'admin');
  } catch (error) {
    alert('Không thể chuyển nhượng quyền Trưởng nhóm.');
  }
};

const handleLeaveGroup = async () => {
  if (!confirm('Bạn có chắc chắn muốn rời nhóm?')) return;
  try {
    await chatStore.removeGroupMember(props.conversation.id, authStore.user.id);
    emit('close');
    chatStore.activeConversationId = null;
  } catch (error) {
    alert('Không thể rời nhóm.');
  }
};

const startEditing = () => {
  editName.value = props.conversation.name;
  avatarFile.value = null;
  avatarPreview.value = null;
  isEditing.value = true;
};

const cancelEditing = () => {
  isEditing.value = false;
};

const handleAvatarChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  avatarFile.value = file;
  const reader = new FileReader();
  reader.onload = (ev) => (avatarPreview.value = ev.target.result);
  reader.readAsDataURL(file);
};

const triggerFileInput = () => {
  fileInput.value?.click();
};

const handleUpdateGroup = async () => {
  if (!editName.value.trim() && !avatarFile.value) return;
  isUpdating.value = true;
  try {
    await chatStore.updateGroupInfo(props.conversation.id, editName.value, avatarFile.value);
    isEditing.value = false;
  } catch (error) {
    alert('Không thể cập nhật thông tin nhóm.');
  } finally {
    isUpdating.value = false;
  }
};
</script>

<template>
  <div
    class="yui-surface w-80 border-l flex flex-col h-full overflow-hidden transition-colors duration-300 flex-shrink-0"
    style="border-color: var(--border-color);"
  >
    <!-- Header -->
    <div class="yui-glass-header h-[68px] flex items-center justify-between px-5 flex-shrink-0">
      <h3 class="font-semibold text-[16px]" style="color: var(--text-primary);">Thông tin nhóm</h3>
      <button @click="emit('close')" class="yui-icon-btn w-8 h-8" aria-label="Đóng">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <!-- Body -->
    <div class="flex-1 overflow-y-auto">
      <!-- Group Basic Info -->
      <div class="flex flex-col items-center py-6 px-4 border-b" style="border-color: var(--border-color);">
        <div v-if="!isEditing" class="flex flex-col items-center w-full">
          <div class="relative mb-3">
            <img
              :src="conversation.avatar ? getFileUrl(conversation.avatar) : `https://ui-avatars.com/api/?name=${conversation.name}&background=random`"
              class="w-20 h-20 rounded-full object-cover shadow-sm"
            />
          </div>
          <h2 class="text-lg font-bold text-center leading-tight mb-1" style="color: var(--text-primary);">
            {{ conversation.name }}
          </h2>
          <p class="text-sm mb-3" style="color: var(--text-secondary);">
            {{ getMembers.length }} thành viên
          </p>
          <div v-if="canManageGroup" class="flex items-center gap-2">
            <button @click="startEditing" class="yui-btn yui-btn-secondary yui-btn-sm rounded-full">
              Chỉnh sửa nhóm
            </button>
            <button @click="showAddMemberModal = true" class="yui-btn yui-btn-primary yui-btn-sm rounded-full">
              + Thêm thành viên
            </button>
          </div>
        </div>

        <div v-else class="flex flex-col items-center w-full">
          <div class="relative mb-4 cursor-pointer group" @click="triggerFileInput">
            <img
              :src="avatarPreview || (conversation.avatar ? getFileUrl(conversation.avatar) : `https://ui-avatars.com/api/?name=${conversation.name}&background=random`)"
              class="w-20 h-20 rounded-full object-cover shadow-sm transition-opacity group-hover:opacity-70"
            />
            <div class="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
              <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <input type="file" ref="fileInput" @change="handleAvatarChange" accept="image/*" class="hidden" />
          </div>

          <input v-model="editName" type="text" class="yui-input text-center mb-3 py-2" placeholder="Tên nhóm" />

          <div class="flex gap-2 w-full justify-center">
            <button @click="cancelEditing" class="yui-btn yui-btn-secondary yui-btn-sm">
              Huỷ
            </button>
            <button @click="handleUpdateGroup" :disabled="isUpdating" class="yui-btn yui-btn-primary yui-btn-sm">
              {{ isUpdating ? 'Đang lưu...' : 'Lưu' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Members List -->
      <div class="py-4">
        <div class="px-5 flex items-center justify-between mb-3">
          <h4 class="text-xs font-semibold uppercase tracking-wider" style="color: var(--text-tertiary);">
            Thành viên ({{ getMembers.length }})
          </h4>
          <button
            v-if="canManageGroup"
            @click="showAddMemberModal = true"
            class="text-xs font-semibold hover:underline"
            style="color: var(--accent-color);"
          >
            + Thêm
          </button>
        </div>

        <div class="space-y-1 px-3">
          <GroupMemberItem
            v-for="participant in getMembers"
            :key="participant.id"
            :participant="participant"
            :currentUserId="authStore.user?.id"
            :isAdmin="isAdmin"
            :canRemove="canRemove(participant)"
            :isRemoving="isRemoving"
            @toggle-sub-admin="handleToggleSubAdmin"
            @transfer-admin="handleTransferAdmin"
            @remove="handleRemoveMember"
          />
        </div>
      </div>
    </div>

    <!-- Footer Actions -->
    <div class="p-4 border-t" style="border-color: var(--border-color);">
      <button @click="handleLeaveGroup" class="yui-btn yui-btn-danger-soft w-full py-2.5">
        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Rời khỏi nhóm
      </button>
    </div>

    <AddGroupMemberModal
      :isOpen="showAddMemberModal"
      :conversation="conversation"
      @close="showAddMemberModal = false"
    />
  </div>
</template>
