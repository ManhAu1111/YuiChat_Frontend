<script setup>
import { ref, computed, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import BaseModal from '../ui/BaseModal.vue';

const props = defineProps({
  message: { type: Object, default: null },
});

const emit = defineEmits(['close']);
const chatStore = useChatStore();

const loading = ref(false);
const errorMsg = ref('');
const historyData = ref(null);

const modalTitle = computed(() =>
  historyData.value?.is_recalled ? 'Kiểm toán tin nhắn đã thu hồi' : 'Lịch sử chỉnh sửa'
);

watch(
  () => props.message,
  async (msg) => {
    if (!msg) {
      historyData.value = null;
      errorMsg.value = '';
      return;
    }
    loading.value = true;
    errorMsg.value = '';
    historyData.value = null;
    try {
      historyData.value = await chatStore.fetchMessageHistory(msg._id || msg.id);
    } catch (err) {
      errorMsg.value = err.response?.data?.message || 'Không thể tải lịch sử tin nhắn.';
    } finally {
      loading.value = false;
    }
  },
  { immediate: true }
);

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
</script>

<template>
  <BaseModal :isOpen="Boolean(message)" :title="modalTitle" @close="emit('close')">
    <div v-if="loading" class="py-8 text-center text-sm" style="color: var(--text-secondary);">
      Đang tải dữ liệu...
    </div>
    <div v-else-if="errorMsg" class="py-4 text-sm" style="color: var(--danger-color);">
      {{ errorMsg }}
    </div>
    <div v-else-if="historyData" class="space-y-3 text-sm">
      <div
        v-if="historyData.is_recalled"
        class="p-3.5 rounded-xl border"
        style="background: var(--danger-bg); border-color: var(--danger-border);"
      >
        <div class="text-xs font-semibold mb-1" style="color: var(--danger-color);">Nội dung gốc trước khi thu hồi</div>
        <p class="whitespace-pre-wrap break-words">{{ historyData.original_content || '(Không có nội dung văn bản)' }}</p>
        <div v-if="historyData.deleted_at" class="text-[11px] mt-1" style="color: var(--text-secondary);">
          Thu hồi lúc: {{ formatDateTime(historyData.deleted_at) }}
        </div>
      </div>

      <div v-else class="yui-surface-subtle p-3.5 rounded-xl">
        <div class="text-xs font-semibold mb-1" style="color: var(--text-secondary);">Nội dung hiện tại</div>
        <p class="whitespace-pre-wrap break-words">{{ historyData.current_content }}</p>
      </div>

      <div v-if="historyData.edit_history && historyData.edit_history.length > 0">
        <div class="text-xs font-semibold mb-2" style="color: var(--text-secondary);">
          Các phiên bản trước ({{ historyData.edit_history.length }})
        </div>
        <div class="space-y-2">
          <div
            v-for="(item, idx) in historyData.edit_history"
            :key="idx"
            class="yui-surface-subtle p-3.5 rounded-xl"
          >
            <p class="whitespace-pre-wrap break-words">{{ item.old_content }}</p>
            <div class="text-[11px] mt-1" style="color: var(--text-secondary);">
              Sửa lúc: {{ formatDateTime(item.edited_at) }}
            </div>
          </div>
        </div>
      </div>
      <div v-else class="text-xs text-center py-2" style="color: var(--text-secondary);">
        {{ historyData.is_recalled ? 'Tin nhắn này chưa từng được chỉnh sửa trước khi thu hồi.' : 'Không có lịch sử chỉnh sửa.' }}
      </div>
    </div>

    <template #footer>
      <button type="button" @click="emit('close')" class="yui-btn yui-btn-secondary">
        Đóng
      </button>
    </template>
  </BaseModal>
</template>
