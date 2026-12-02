<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import { useAuthStore } from '../../../stores/auth';
import api from '../../../services/api';
import { useStatusStore } from '../../../stores/statusStore';
import { useProfileStore } from '../../../stores/profileStore';
import FriendshipButton from '../ui/FriendshipButton.vue';
import StatusIconBadge from '../sidebar/StatusIconBadge.vue';
import UserAvatar from '../ui/UserAvatar.vue';
import StatusUpdateModal from '../ui/StatusUpdateModal.vue';
import ThoughtBubble from '../ui/ThoughtBubble.vue';
import EmotionStatusPicker from '../ui/EmotionStatusPicker.vue';
import AppearanceSettingsSection from '../ui/AppearanceSettingsSection.vue';
import AvatarPickerModal from '../modals/AvatarPickerModal.vue';

const props = defineProps({
  initialSection: {
    type: String,
    default: 'profile', // 'profile' | 'settings'
  },
});

const authStore = useAuthStore();
const statusStore = useStatusStore();
const profileStore = useProfileStore();
const emit = defineEmits(['back']);

const activeSection = ref(props.initialSection || 'profile');

watch(
  () => props.initialSection,
  (val) => {
    if (val === 'profile' || val === 'settings') {
      activeSection.value = val;
    }
  }
);

const displayUser = computed(() => {
  if (profileStore.viewingUserId && profileStore.viewedUser) {
    return profileStore.viewedUser;
  }

  if (authStore.user) {
    const foundInStatusStore = statusStore.statuses.find((u) => u.id === authStore.user.id);
    if (foundInStatusStore && foundInStatusStore.status !== undefined) {
      return { ...authStore.user, status: foundInStatusStore.status };
    }
    return authStore.user;
  }

  return null;
});

const isCurrentUserProfile = computed(() => {
  if (!authStore.user || !displayUser.value) return false;
  return authStore.user.id === displayUser.value.id;
});

// Nếu đang xem hồ sơ người khác thì luôn hiển thị phần hồ sơ
watch(isCurrentUserProfile, (isMine) => {
  if (!isMine) {
    activeSection.value = 'profile';
    isEditing.value = false;
  }
});

const isStatusModalOpen = ref(false);
const isAvatarModalOpen = ref(false);
const isEditing = ref(false);
const isSaving = ref(false);
const isUploading = ref(false);
const editForm = ref({
  name: '',
  username: '',
  avatar: '',
});

const statusText = computed(() => {
  if (!displayUser.value?.status || !displayUser.value.status.content) return null;
  return displayUser.value.status.content;
});

const selectDefaultAvatar = (avatarUrl) => {
  editForm.value.avatar = avatarUrl;
  isAvatarModalOpen.value = false;
};

onMounted(async () => {
  if (!authStore.user) await authStore.fetchUser();
  resetForm();
});

const resetForm = () => {
  if (authStore.user) {
    editForm.value = {
      name: authStore.user.name || '',
      username: authStore.user.username || '',
      avatar: authStore.user.avatar || '',
    };
  }
};

const handleLogout = async () => {
  if (confirm('Bạn có chắc chắn muốn đăng xuất không?')) {
    await authStore.logout();
  }
};

const toggleEdit = () => {
  if (isEditing.value) {
    resetForm();
  }
  isEditing.value = !isEditing.value;
};

const handleAvatarUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  isUploading.value = true;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('context', 'image');

  try {
    const response = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    editForm.value.avatar = response.data.url;
  } catch (error) {
    console.error('Lỗi upload avatar:', error);
    alert('Không thể tải ảnh lên. Vui lòng thử lại.');
  } finally {
    isUploading.value = false;
  }
};

const triggerFileInput = () => {
  document.getElementById('avatar-upload')?.click();
};

const handleSave = async () => {
  isSaving.value = true;
  try {
    await authStore.updateProfile(editForm.value);
    isEditing.value = false;
  } catch (error) {
    console.error('Lỗi cập nhật hồ sơ:', error);
    alert('Không thể cập nhật hồ sơ. Vui lòng thử lại (Username có thể đã tồn tại).');
  } finally {
    isSaving.value = false;
  }
};
</script>

<template>
  <div class="yui-surface relative flex flex-col h-full transition-colors duration-300">
    <!-- Top Header với nút chuyển nhanh Hồ sơ / Cài đặt (khi là trang của chính mình) -->
    <div class="yui-glass-header h-[68px] flex items-center justify-between px-5 flex-shrink-0 relative z-10">
      <div class="flex items-center gap-2.5">
        <button
          class="yui-icon-btn md:hidden w-8 h-8"
          @click="emit('back')"
          aria-label="Quay lại"
        >
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 class="font-semibold" style="font-size: 17px; letter-spacing: -0.374px; color: var(--text-primary);">
          {{ isCurrentUserProfile ? (activeSection === 'settings' ? 'Cài đặt' : 'Tôi') : 'Hồ sơ' }}
        </h2>
      </div>

      <!-- Segmented Control: Hồ sơ | Cài đặt -->
      <div
        v-if="isCurrentUserProfile"
        class="inline-flex p-1 rounded-xl border"
        style="background: var(--bg-secondary); border-color: var(--border-color);"
      >
        <button
          type="button"
          @click="activeSection = 'profile'"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
          :style="
            activeSection === 'profile'
              ? 'background: var(--accent-color); color: #ffffff;'
              : 'color: var(--text-secondary);'
          "
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span>Hồ sơ</span>
        </button>

        <button
          type="button"
          id="profile-settings-subtab"
          @click="activeSection = 'settings'; isEditing = false"
          class="px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5"
          :style="
            activeSection === 'settings'
              ? 'background: var(--accent-color); color: #ffffff;'
              : 'color: var(--text-secondary);'
          "
        >
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
            />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Cài đặt</span>
        </button>
      </div>
    </div>

    <!-- Scrollable Content -->
    <div class="flex-1 overflow-y-auto pb-[120px]">
      <!-- Loading -->
      <div v-if="(!authStore.user && !profileStore.viewedUser) || profileStore.isLoading" class="flex flex-col items-center justify-center h-full">
        <svg class="w-8 h-8 animate-spin-smooth transition-colors duration-300" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-20" cx="12" cy="12" r="10" stroke="var(--text-primary)" stroke-width="3" />
          <path class="opacity-60" fill="var(--accent-color)" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <p class="mt-3 text-sm transition-colors duration-300" style="letter-spacing: -0.224px; color: var(--text-secondary);">
          Đang tải hồ sơ...
        </p>
      </div>

      <!-- SECTION: CÀI ĐẶT GIAO DIỆN & HIỂN THỊ (Gộp trong tab Tôi) -->
      <div v-else-if="isCurrentUserProfile && activeSection === 'settings'" class="px-6 sm:px-8 pt-8 pb-10 max-w-2xl mx-auto w-full">
        <div class="mb-6">
          <h3 class="font-display font-semibold text-2xl mb-1" style="color: var(--text-primary);">
            Giao diện & Hiển thị
          </h3>
          <p class="text-sm" style="color: var(--text-secondary);">
            Tùy chỉnh cách YuiChat hiển thị trên thiết bị của bạn.
          </p>
        </div>

        <AppearanceSettingsSection />
      </div>

      <!-- SECTION: HỒ SƠ CÁ NHÂN -->
      <div v-else-if="displayUser" class="flex flex-col items-center px-6 pt-10 pb-10 max-w-sm mx-auto w-full">
        <!-- Header with Cancel/Save when editing -->
        <div v-if="isEditing" class="w-full flex justify-between items-center mb-6 px-2">
          <button @click="toggleEdit" class="yui-btn yui-btn-ghost yui-btn-sm text-[14px]">
            Hủy
          </button>
          <button @click="handleSave" :disabled="isSaving" class="yui-btn yui-btn-primary yui-btn-sm text-[14px]">
            {{ isSaving ? 'Đang lưu...' : 'Xong' }}
          </button>
        </div>

        <!-- Avatar -->
        <div class="relative mb-6">
          <ThoughtBubble
            v-if="!isEditing"
            :text="statusText"
            :isCurrentUser="isCurrentUserProfile"
            positionClass="absolute -top-2 -translate-y-1/2 left-1/2 -translate-x-1/2 z-30"
            @click="isStatusModalOpen = true"
          />

          <UserAvatar
            :user="isEditing ? { ...displayUser, avatar: editForm.avatar, name: editForm.name } : displayUser"
            sizeClass="w-24 h-24"
            :showOnline="!isEditing"
            onlineDotClass="w-5 h-5 border-2"
            :disableClick="true"
            class="group"
            :class="{ 'opacity-50': isUploading }"
          >
            <template #badge>
              <div
                v-if="isEditing"
                @click="isAvatarModalOpen = true"
                class="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity z-20"
              >
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>

              <input type="file" id="avatar-upload" class="hidden" accept="image/*" @change="handleAvatarUpload" />

              <StatusIconBadge
                v-if="!isEditing && displayUser.status?.icon"
                :iconCode="displayUser.status.icon"
                positionClass="-top-1 -right-1"
              />
            </template>
          </UserAvatar>
        </div>

        <StatusUpdateModal :isOpen="isStatusModalOpen" @close="isStatusModalOpen = false" />

        <!-- View Mode Details -->
        <template v-if="!isEditing">
          <h2
            class="font-display font-semibold mb-1 transition-colors duration-300 text-center"
            style="font-size: 28px; line-height: 1.14; letter-spacing: 0.196px; color: var(--text-primary);"
          >
            {{ displayUser.name }}
          </h2>
          <p class="text-sm mb-1 transition-colors duration-300 text-center" style="letter-spacing: -0.224px; color: var(--text-secondary);">
            @{{ displayUser.username }}
          </p>
          <p class="text-sm mb-8 transition-colors duration-300 text-center" style="letter-spacing: -0.224px; color: var(--text-tertiary);">
            {{ displayUser.email }}
          </p>

          <!-- Actions -->
          <div v-if="isCurrentUserProfile" class="w-full space-y-3">
            <button @click="toggleEdit" class="yui-btn yui-btn-primary w-full py-3 text-[15px] font-semibold">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
              <span>Chỉnh sửa hồ sơ</span>
            </button>

            <button @click="handleLogout" class="yui-btn yui-btn-danger-soft w-full py-3 text-[15px]">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="1.8"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
              <span>Đăng xuất</span>
            </button>
          </div>

          <!-- Friendship Actions for Other Users -->
          <div v-if="!isCurrentUserProfile" class="w-full flex justify-center mb-6">
            <FriendshipButton :targetUserId="displayUser.id" />
          </div>

          <!-- Emotion Status Selection -->
          <EmotionStatusPicker v-if="isCurrentUserProfile" />
        </template>

        <!-- Edit Mode Details -->
        <template v-else>
          <div class="w-full space-y-4">
            <div class="flex flex-col">
              <label class="yui-label px-1">Tên hiển thị</label>
              <input v-model="editForm.name" type="text" class="yui-input py-3" placeholder="Nhập tên của bạn" />
            </div>

            <div class="flex flex-col">
              <label class="yui-label px-1">Tên người dùng (@username)</label>
              <input v-model="editForm.username" type="text" class="yui-input py-3" placeholder="Nhập tên đăng nhập" />
            </div>

            <div class="flex flex-col">
              <label class="yui-label px-1">Email (Không thể thay đổi)</label>
              <input :value="authStore.user.email" disabled type="email" class="yui-input py-3" />
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <AvatarPickerModal
    :isOpen="isAvatarModalOpen"
    :selectedAvatar="editForm.avatar"
    @close="isAvatarModalOpen = false"
    @select-default="selectDefaultAvatar"
    @upload-click="triggerFileInput"
  />
</template>
