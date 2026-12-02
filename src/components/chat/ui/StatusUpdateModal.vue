<script setup>
import { ref, onMounted } from 'vue';
import { useStatusStore } from '../../../stores/statusStore';
import { useAuthStore } from '../../../stores/auth';
import { STATUS_ICONS } from '../../../constants/statusIcons';
import ThoughtBubble from './ThoughtBubble.vue';
import BaseModal from './BaseModal.vue';

defineProps({
  isOpen: {
    type: Boolean,
    required: true,
  },
});

const emit = defineEmits(['close']);

const statusStore = useStatusStore();
const authStore = useAuthStore();

const statusText = ref('');
const selectedIcon = ref(null);
const isSaving = ref(false);

onMounted(() => {
  const currentUserStatus = statusStore.statuses.find((u) => u.id === authStore.user?.id)?.status;
  if (currentUserStatus) {
    statusText.value = currentUserStatus.content || '';
    selectedIcon.value = currentUserStatus.icon || null;
  }
});

const handleSave = async () => {
  isSaving.value = true;
  try {
    await statusStore.updateStatus(selectedIcon.value, statusText.value);
    emit('close');
  } catch (error) {
    console.error('Lỗi khi lưu trạng thái:', error);
  } finally {
    isSaving.value = false;
  }
};

const clearStatus = async () => {
  statusText.value = '';
  selectedIcon.value = null;
  await handleSave();
};
</script>

<template>
  <BaseModal :isOpen="isOpen" title="Cập nhật trạng thái" size="sm" @close="emit('close')">
    <!-- Live Preview -->
    <div class="flex flex-col items-center justify-center mb-5 min-h-[50px]">
      <ThoughtBubble
        v-if="statusText"
        :text="statusText"
        :isCurrentUser="false"
        positionClass="relative"
      />
    </div>

    <!-- Text Input -->
    <div class="mb-5">
      <label class="yui-label text-[13px]">Suy nghĩ của bạn</label>
      <textarea
        v-model="statusText"
        maxlength="250"
        rows="3"
        placeholder="Bạn đang nghĩ gì?"
        class="yui-input resize-none"
        @keyup.ctrl.enter="handleSave"
      ></textarea>
    </div>

    <!-- Icon Selector -->
    <div>
      <label class="yui-label text-[13px]">Cảm xúc (Tùy chọn)</label>
      <div class="grid grid-cols-6 gap-2">
        <button
          v-for="(path, code) in STATUS_ICONS"
          :key="code"
          type="button"
          @click="selectedIcon = selectedIcon === code ? null : code"
          class="aspect-square rounded-full flex items-center justify-center border-2 transition-all hover:scale-105"
          :style="
            selectedIcon === code
              ? 'border-color: var(--accent-color); background: var(--accent-light);'
              : 'border-color: transparent; background: var(--bg-secondary);'
          "
        >
          <img :src="path" class="w-7 h-7" alt="status icon" />
        </button>
      </div>
    </div>

    <template #footer>
      <button type="button" @click="clearStatus" :disabled="isSaving" class="yui-btn yui-btn-danger-soft flex-1">
        Xóa
      </button>
      <button type="button" @click="handleSave" :disabled="isSaving" class="yui-btn yui-btn-primary flex-[2]">
        <svg v-if="isSaving" class="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
        <span>{{ isSaving ? 'Đang lưu...' : 'Lưu trạng thái' }}</span>
      </button>
    </template>
  </BaseModal>
</template>
