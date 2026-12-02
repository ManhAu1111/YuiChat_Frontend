<script setup>
import { ref, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import BaseModal from '../ui/BaseModal.vue';

const props = defineProps({
  message: { type: Object, default: null },
});

const emit = defineEmits(['close']);
const chatStore = useChatStore();

const isSubmitting = ref(false);
const errorMsg = ref('');

watch(
  () => props.message,
  () => {
    errorMsg.value = '';
  }
);

const handleConfirm = async () => {
  if (!props.message) return;
  isSubmitting.value = true;
  errorMsg.value = '';
  try {
    await chatStore.recallMessage(props.message._id || props.message.id);
    emit('close');
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Không thể thu hồi tin nhắn. Vui lòng thử lại.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <BaseModal :isOpen="Boolean(message)" title="Thu hồi tin nhắn?" size="sm" @close="emit('close')">
    <p class="text-sm leading-relaxed" style="color: var(--text-secondary);">
      Tin nhắn này sẽ bị thu hồi và không còn hiển thị nội dung với mọi người trong cuộc trò chuyện.
    </p>
    <p v-if="errorMsg" class="text-xs mt-3" style="color: var(--danger-color);">{{ errorMsg }}</p>

    <template #footer>
      <button type="button" @click="emit('close')" :disabled="isSubmitting" class="yui-btn yui-btn-secondary">
        Hủy
      </button>
      <button type="button" @click="handleConfirm" :disabled="isSubmitting" class="yui-btn yui-btn-danger">
        {{ isSubmitting ? 'Đang thu hồi...' : 'Thu hồi' }}
      </button>
    </template>
  </BaseModal>
</template>
