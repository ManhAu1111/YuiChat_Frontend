<script setup>
defineProps({
  isOpen: { type: Boolean, default: false },
  position: {
    type: Object,
    default: () => ({ top: 0, left: 0, origin: 'bottom right' }),
  },
  isRecalled: { type: Boolean, default: false },
  canCreateTask: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  canViewHistory: { type: Boolean, default: false },
  canRecall: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'create-task', 'edit', 'view-history', 'recall']);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[110]"
      @click="emit('close')"
      @contextmenu.prevent="emit('close')"
    >
      <Transition name="yui-pop" appear>
        <div
          v-if="isOpen"
          @click.stop
          class="yui-popover fixed w-48 rounded-2xl z-[111] p-1.5 space-y-0.5"
          :style="{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transformOrigin: position.origin,
          }"
        >
          <button v-if="canCreateTask" @click.stop="emit('close'); emit('create-task')" class="yui-menu-item">
            <svg class="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <span>Lưu làm nhiệm vụ</span>
          </button>

          <button v-if="canEdit" @click.stop="emit('close'); emit('edit')" class="yui-menu-item">
            <svg class="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            <span>Chỉnh sửa</span>
          </button>

          <button v-if="canViewHistory" @click.stop="emit('close'); emit('view-history')" class="yui-menu-item">
            <svg class="w-4 h-4 opacity-75" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{{ isRecalled ? 'Xem nội dung gốc' : 'Lịch sử chỉnh sửa' }}</span>
          </button>

          <button v-if="canRecall" @click.stop="emit('close'); emit('recall')" class="yui-menu-item yui-menu-item-danger">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            <span>Thu hồi</span>
          </button>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
