<script setup>
import { ref, computed } from 'vue';
import { useTaskStore } from '../../../stores/taskStore';
import TaskItem from '../ui/TaskItem.vue';
import TaskCreateModal from '../modals/TaskCreateModal.vue';

const emit = defineEmits(['back', 'open-chat']);
const taskStore = useTaskStore();

const activeFilter = ref('all'); // 'all' | 'pending' | 'done'
const searchQuery = ref('');
const isCreateModalOpen = ref(false);
const extractFeedback = ref('');

const filters = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chưa xong' },
  { id: 'done', label: 'Đã xong' },
];

const filteredTasks = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  return taskStore.sortedTasks.filter((task) => {
    if (activeFilter.value === 'pending' && task.is_done) return false;
    if (activeFilter.value === 'done' && !task.is_done) return false;
    if (!q) return true;
    return (
      (task.title || '').toLowerCase().includes(q) ||
      (task.conversation_name || '').toLowerCase().includes(q) ||
      (task.deadline || '').toLowerCase().includes(q)
    );
  });
});

const handleExtractTasks = async () => {
  extractFeedback.value = '';
  const added = await taskStore.extractTasksFromConversations();
  extractFeedback.value =
    added > 0
      ? `Đã trích xuất thêm ${added} nhiệm vụ từ tin nhắn.`
      : 'Không tìm thấy nhiệm vụ mới nào trong các tin nhắn gần đây.';
  setTimeout(() => {
    extractFeedback.value = '';
  }, 4000);
};

const handleCreateTask = (payload) => {
  taskStore.addManualTask(payload);
};
</script>

<template>
  <div class="yui-surface flex flex-col h-full transition-colors duration-300">
    <!-- Header -->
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
        <div>
          <h2 class="font-semibold leading-tight" style="font-size: 17px; letter-spacing: -0.374px; color: var(--text-primary);">
            Nhiệm vụ
          </h2>
          <p class="text-[11px]" style="color: var(--text-secondary);">
            {{ taskStore.pendingCount }} chưa xong · {{ taskStore.completedCount }} đã hoàn thành
          </p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button
          type="button"
          @click="handleExtractTasks"
          :disabled="taskStore.isExtracting"
          class="yui-btn yui-btn-secondary yui-btn-sm"
          title="Quét các cuộc trò chuyện để trích xuất nhiệm vụ"
        >
          <svg
            class="w-3.5 h-3.5"
            :class="{ 'animate-spin': taskStore.isExtracting }"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <span class="hidden sm:inline">{{ taskStore.isExtracting ? 'Đang quét...' : 'Quét tin nhắn' }}</span>
        </button>

        <button
          type="button"
          @click="isCreateModalOpen = true"
          class="yui-btn yui-btn-primary yui-btn-sm"
        >
          + Thêm
        </button>
      </div>
    </div>

    <!-- Body -->
    <div class="flex-1 overflow-y-auto px-5 py-4 pb-[120px]">
      <div class="max-w-2xl mx-auto space-y-4">
        <!-- Thông báo kết quả trích xuất -->
        <Transition name="yui-pop">
          <div
            v-if="extractFeedback"
            class="px-4 py-2.5 rounded-xl text-xs font-medium flex items-center justify-between"
            style="background: var(--accent-light); color: var(--accent-color);"
          >
            <span>{{ extractFeedback }}</span>
            <button type="button" @click="extractFeedback = ''" class="opacity-70 hover:opacity-100 ml-2">✕</button>
          </div>
        </Transition>

        <!-- Search & Filter Bar -->
        <div class="flex flex-col sm:flex-row sm:items-center gap-3">
          <div class="relative flex-1">
            <svg
              class="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style="color: var(--text-tertiary);"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Tìm nhiệm vụ, cuộc trò chuyện hoặc thời hạn..."
              class="yui-input-pill pl-9 pr-4 py-2 text-sm"
            />
          </div>

          <div
            class="inline-flex p-1 rounded-xl border self-start sm:self-auto"
            style="background: var(--bg-secondary); border-color: var(--border-color);"
          >
            <button
              v-for="f in filters"
              :key="f.id"
              type="button"
              @click="activeFilter = f.id"
              class="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              :style="
                activeFilter === f.id
                  ? 'background: var(--accent-color); color: #ffffff;'
                  : 'color: var(--text-secondary);'
              "
            >
              {{ f.label }}
            </button>
          </div>
        </div>

        <!-- Danh sách nhiệm vụ -->
        <div v-if="filteredTasks.length > 0" class="space-y-2.5">
          <TaskItem
            v-for="task in filteredTasks"
            :key="task.id"
            :task="task"
            @toggle="taskStore.toggleTask($event)"
            @delete="taskStore.deleteTask($event)"
            @open-chat="emit('open-chat', $event)"
          />

          <div v-if="taskStore.completedCount > 0 && activeFilter !== 'pending'" class="pt-2 flex justify-end">
            <button
              type="button"
              @click="taskStore.clearCompleted()"
              class="yui-btn yui-btn-ghost yui-btn-sm text-xs"
            >
              Xóa các nhiệm vụ đã hoàn thành ({{ taskStore.completedCount }})
            </button>
          </div>
        </div>

        <!-- Empty State -->
        <div v-else class="flex flex-col items-center justify-center text-center py-16 px-4">
          <div
            class="w-16 h-16 rounded-full flex items-center justify-center mb-4"
            style="background: var(--accent-light); color: var(--accent-color);"
          >
            <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.6"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
          </div>
          <h3 class="text-base font-semibold mb-1" style="color: var(--text-primary);">
            {{ searchQuery ? 'Không tìm thấy nhiệm vụ phù hợp' : 'Chưa có nhiệm vụ nào' }}
          </h3>
          <p class="text-sm max-w-xs mb-5" style="color: var(--text-secondary);">
            Quét tin nhắn từ các cuộc trò chuyện để tự động trích xuất công việc cần làm, hoặc lưu trực tiếp từ menu của từng tin nhắn.
          </p>
          <button
            v-if="!searchQuery"
            type="button"
            @click="handleExtractTasks"
            :disabled="taskStore.isExtracting"
            class="yui-btn yui-btn-primary"
          >
            {{ taskStore.isExtracting ? 'Đang quét tin nhắn...' : 'Quét tin nhắn trích xuất nhiệm vụ' }}
          </button>
        </div>
      </div>
    </div>

    <TaskCreateModal
      :isOpen="isCreateModalOpen"
      @close="isCreateModalOpen = false"
      @created="handleCreateTask"
    />
  </div>
</template>
