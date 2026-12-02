<script setup>
import SelectionCheckbox from './SelectionCheckbox.vue';

defineProps({
  task: { type: Object, required: true },
});

const emit = defineEmits(['toggle', 'delete', 'open-chat']);

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};
</script>

<template>
  <div
    class="yui-surface-subtle rounded-[16px] p-4 transition-all duration-200 group flex items-start gap-3"
    :class="{ 'opacity-65': task.is_done }"
  >
    <!-- Checkbox hoàn thành -->
    <button
      type="button"
      @click="emit('toggle', task.id)"
      class="mt-0.5 flex-shrink-0 cursor-pointer"
      :aria-label="task.is_done ? 'Đánh dấu chưa hoàn thành' : 'Đánh dấu hoàn thành'"
    >
      <SelectionCheckbox :checked="task.is_done" />
    </button>

    <!-- Nội dung nhiệm vụ -->
    <div class="flex-1 min-w-0">
      <p
        class="text-[14px] font-medium leading-snug break-words transition-colors"
        :class="task.is_done ? 'line-through' : ''"
        :style="task.is_done ? 'color: var(--text-secondary);' : 'color: var(--text-primary);'"
      >
        {{ task.title }}
      </p>

      <!-- Trích dẫn tin nhắn gốc nếu khác tiêu đề -->
      <p
        v-if="task.source_excerpt && task.source_excerpt !== task.title"
        class="text-xs mt-1.5 pl-2.5 border-l-2 line-clamp-2"
        style="border-color: var(--border-color); color: var(--text-secondary);"
      >
        "{{ task.source_excerpt }}"
      </p>

      <!-- Metadata tags: hạn chót, nguồn hội thoại, người gửi, thời gian -->
      <div class="flex flex-wrap items-center gap-1.5 mt-2.5">
        <span
          v-if="task.deadline"
          class="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full"
          style="background: var(--accent-light); color: var(--accent-color);"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {{ task.deadline }}
        </span>

        <button
          v-if="task.conversation_id"
          type="button"
          @click="emit('open-chat', task.conversation_id)"
          class="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full transition-colors hover:opacity-80"
          style="background: var(--hover-bg); color: var(--text-secondary);"
          title="Mở cuộc trò chuyện chứa tin nhắn này"
        >
          <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span class="truncate max-w-[140px]">{{ task.conversation_name || 'Hội thoại' }}</span>
        </button>

        <span
          v-if="task.source_type === 'extracted'"
          class="text-[11px] px-2 py-0.5 rounded-full"
          style="background: var(--hover-bg); color: var(--text-tertiary);"
        >
          Trích xuất từ {{ task.sender_name || 'tin nhắn' }}
        </span>

        <span class="text-[11px] ml-auto" style="color: var(--text-tertiary);">
          {{ formatDate(task.created_at) }}
        </span>
      </div>
    </div>

    <!-- Nút xóa -->
    <button
      type="button"
      @click="emit('delete', task.id)"
      class="yui-icon-btn w-7 h-7 opacity-0 group-hover:opacity-100 focus:opacity-100"
      style="color: var(--danger-color);"
      title="Xóa nhiệm vụ"
      aria-label="Xóa nhiệm vụ"
    >
      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
        />
      </svg>
    </button>
  </div>
</template>
