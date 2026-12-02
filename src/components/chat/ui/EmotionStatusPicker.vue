<script setup>
import { ref } from 'vue';
import { useStatusStore } from '../../../stores/statusStore';
import { STATUS_ICONS } from '../../../constants/statusIcons';

const statusStore = useStatusStore();
const isUpdatingStatus = ref(false);

const handleSelectStatus = async (iconCode) => {
  isUpdatingStatus.value = true;
  try {
    await statusStore.updateStatus(iconCode, null);
    alert('Đã cập nhật trạng thái cảm xúc!');
  } catch (err) {
    alert('Có lỗi xảy ra khi cập nhật trạng thái.');
  } finally {
    isUpdatingStatus.value = false;
  }
};
</script>

<template>
  <div class="w-full mt-8 pt-6 border-t" style="border-color: var(--border-color);">
    <h3 class="font-medium text-sm mb-4 transition-colors duration-300" style="color: var(--text-secondary);">
      Trạng thái cảm xúc (24h)
    </h3>

    <div class="grid grid-cols-4 gap-4">
      <button
        v-for="(path, code) in STATUS_ICONS"
        :key="code"
        @click="handleSelectStatus(code)"
        :disabled="isUpdatingStatus"
        class="yui-surface-subtle relative w-14 h-14 rounded-full flex items-center justify-center transition-transform hover:scale-110 active:scale-95 disabled:opacity-50"
      >
        <img :src="path" class="w-8 h-8 drop-shadow-md" alt="status icon" />
      </button>
    </div>
  </div>
</template>
