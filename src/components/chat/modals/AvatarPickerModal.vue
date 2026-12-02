<script setup>
import { DEFAULT_AVATARS } from '../../../constants/defaultAvatars';
import BaseModal from '../ui/BaseModal.vue';

defineProps({
  isOpen: { type: Boolean, default: false },
  selectedAvatar: { type: String, default: '' },
});

const emit = defineEmits(['close', 'select-default', 'upload-click']);
</script>

<template>
  <BaseModal :isOpen="isOpen" title="Chọn Ảnh Đại Diện" @close="emit('close')">
    <button
      type="button"
      @click="emit('upload-click'); emit('close')"
      class="yui-btn yui-btn-secondary w-full py-3 mb-6"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
      <span>Tải ảnh từ thiết bị</span>
    </button>

    <h3 class="text-[14px] font-semibold mb-3" style="color: var(--text-secondary);">
      Hoặc chọn từ thư viện:
    </h3>

    <div class="grid grid-cols-4 gap-3">
      <button
        v-for="avatar in DEFAULT_AVATARS"
        :key="avatar"
        type="button"
        @click="emit('select-default', avatar)"
        class="aspect-square rounded-full overflow-hidden border-2 transition-transform hover:scale-105"
        :style="
          selectedAvatar === avatar
            ? 'border-color: var(--accent-color);'
            : 'border-color: transparent;'
        "
      >
        <img :src="avatar" class="w-full h-full object-cover" style="background: var(--bg-secondary);" />
      </button>
    </div>
  </BaseModal>
</template>
