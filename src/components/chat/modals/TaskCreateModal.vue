<script setup>
import { ref, computed, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import { useAuthStore } from '../../../stores/auth';
import BaseModal from '../ui/BaseModal.vue';

const props = defineProps({
  isOpen: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'created']);

const chatStore = useChatStore();
const authStore = useAuthStore();

const title = ref('');
const deadline = ref('');
const selectedConversationId = ref('');

watch(
  () => props.isOpen,
  (open) => {
    if (open) {
      title.value = '';
      deadline.value = '';
      selectedConversationId.value = '';
    }
  }
);

const conversationOptions = computed(() =>
  (chatStore.conversations || []).map((conv) => {
    let name = conv.name || 'Nhóm chat';
    if (!conv.is_group) {
      const other = conv.participants?.find((p) => Number(p.user_id) !== Number(authStore.user?.id));
      name = other?.user?.name || 'Cuộc trò chuyện';
    }
    return { id: conv.id, name };
  })
);

const handleSubmit = () => {
  if (!title.value.trim()) return;
  const conv = conversationOptions.value.find((c) => String(c.id) === String(selectedConversationId.value));
  emit('created', {
    title: title.value.trim(),
    deadline: deadline.value.trim() || null,
    conversationId: conv ? conv.id : null,
    conversationName: conv ? conv.name : null,
  });
  emit('close');
};
</script>

<template>
  <BaseModal :isOpen="isOpen" title="Thêm nhiệm vụ mới" size="sm" @close="emit('close')">
    <form id="create-task-form" @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="yui-label">Nội dung nhiệm vụ</label>
        <textarea
          v-model="title"
          rows="3"
          required
          placeholder="Ví dụ: Nộp báo cáo đồ án chương 3..."
          class="yui-input resize-none"
        ></textarea>
      </div>

      <div>
        <label class="yui-label">Thời hạn (Tuỳ chọn)</label>
        <input
          v-model="deadline"
          type="text"
          placeholder="Ví dụ: Hôm nay 18:00, Ngày mai, 20/12..."
          class="yui-input"
        />
      </div>

      <div>
        <label class="yui-label">Gắn với cuộc trò chuyện (Tuỳ chọn)</label>
        <select v-model="selectedConversationId" class="yui-input">
          <option value="">Không gắn cuộc trò chuyện</option>
          <option v-for="conv in conversationOptions" :key="conv.id" :value="conv.id">
            {{ conv.name }}
          </option>
        </select>
      </div>
    </form>

    <template #footer>
      <button type="button" @click="emit('close')" class="yui-btn yui-btn-secondary">
        Huỷ
      </button>
      <button
        type="submit"
        form="create-task-form"
        :disabled="!title.trim()"
        class="yui-btn yui-btn-primary"
      >
        Thêm nhiệm vụ
      </button>
    </template>
  </BaseModal>
</template>
