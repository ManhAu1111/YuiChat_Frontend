<script setup>
import { ref, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import BaseModal from '../ui/BaseModal.vue';

const props = defineProps({
  message: { type: Object, default: null },
});

const emit = defineEmits(['close']);
const chatStore = useChatStore();

const content = ref('');
const isSubmitting = ref(false);
const errorMsg = ref('');

watch(
  () => props.message,
  (msg) => {
    content.value = msg?.content || '';
    errorMsg.value = '';
  },
  { immediate: true }
);

const handleSubmit = async () => {
  if (!props.message) return;
  const trimmed = content.value.trim();
  if (!trimmed) {
    errorMsg.value = 'Nội dung tin nhắn không được để trống.';
    return;
  }
  if (trimmed === (props.message.content || '').trim()) {
    emit('close');
    return;
  }
  isSubmitting.value = true;
  errorMsg.value = '';
  try {
    await chatStore.editMessage(props.message._id || props.message.id, trimmed);
    emit('close');
  } catch (err) {
    errorMsg.value = err.response?.data?.message || 'Không thể chỉnh sửa tin nhắn. Vui lòng thử lại.';
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <BaseModal :isOpen="Boolean(message)" title="Chỉnh sửa tin nhắn" @close="emit('close')">
    <textarea
      v-model="content"
      rows="4"
      class="yui-input resize-none"
      placeholder="Nhập nội dung mới..."
      @keydown.ctrl.enter.prevent="handleSubmit"
      @keydown.meta.enter.prevent="handleSubmit"
    ></textarea>
    <p v-if="errorMsg" class="text-xs mt-2" style="color: var(--danger-color);">{{ errorMsg }}</p>

    <template #footer>
      <button type="button" @click="emit('close')" :disabled="isSubmitting" class="yui-btn yui-btn-secondary">
        Hủy
      </button>
      <button type="button" @click="handleSubmit" :disabled="isSubmitting" class="yui-btn yui-btn-primary">
        {{ isSubmitting ? 'Đang lưu...' : 'Lưu thay đổi' }}
      </button>
    </template>
  </BaseModal>
</template>
