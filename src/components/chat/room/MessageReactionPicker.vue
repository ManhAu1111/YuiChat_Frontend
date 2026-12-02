<script setup>
const QUICK_REACTIONS = ['👍', '❤️', '😂', '😮', '😢', '😡'];

defineProps({
  isOpen: { type: Boolean, default: false },
  position: {
    type: Object,
    default: () => ({ top: 0, left: 0, origin: 'bottom center' }),
  },
  myReactionEmoji: { type: String, default: null },
  showTouchActions: { type: Boolean, default: false },
  canCreateTask: { type: Boolean, default: false },
  canEdit: { type: Boolean, default: false },
  canViewHistory: { type: Boolean, default: false },
  canRecall: { type: Boolean, default: false },
});

const emit = defineEmits(['close', 'react', 'forward', 'create-task', 'edit', 'view-history', 'recall']);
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
          class="fixed z-[111] flex flex-col items-center gap-2"
          :style="{
            top: `${position.top}px`,
            left: `${position.left}px`,
            width: '272px',
            transformOrigin: position.origin,
          }"
        >
          <!-- Dãy 6 cảm xúc -->
          <div class="yui-popover w-full px-2 py-1.5 rounded-full flex items-center justify-between">
            <button
              v-for="emoji in QUICK_REACTIONS"
              :key="emoji"
              type="button"
              @click.stop="emit('react', emoji)"
              class="w-10 h-10 rounded-full flex items-center justify-center text-2xl transition-transform hover:scale-125 active:scale-90"
              :style="myReactionEmoji === emoji ? 'background: var(--accent-light);' : ''"
              :title="myReactionEmoji === emoji ? `Gỡ ${emoji}` : `Thả ${emoji}`"
            >
              {{ emoji }}
            </button>
          </div>

          <!-- Thanh thao tác nhanh khi nhấn giữ trên màn hình cảm ứng -->
          <div
            v-if="showTouchActions"
            class="yui-popover w-full p-1.5 rounded-2xl flex flex-wrap items-center justify-center gap-1 text-xs font-medium"
          >
            <button type="button" @click.stop="emit('close'); emit('forward')" class="yui-btn yui-btn-ghost yui-btn-sm">
              Chuyển tiếp
            </button>
            <button v-if="canCreateTask" type="button" @click.stop="emit('close'); emit('create-task')" class="yui-btn yui-btn-ghost yui-btn-sm">
              Lưu nhiệm vụ
            </button>
            <button v-if="canEdit" type="button" @click.stop="emit('close'); emit('edit')" class="yui-btn yui-btn-ghost yui-btn-sm">
              Chỉnh sửa
            </button>
            <button v-if="canViewHistory" type="button" @click.stop="emit('close'); emit('view-history')" class="yui-btn yui-btn-ghost yui-btn-sm">
              Lịch sử
            </button>
            <button
              v-if="canRecall"
              type="button"
              @click.stop="emit('close'); emit('recall')"
              class="yui-btn yui-btn-sm yui-menu-item-danger w-auto"
            >
              Thu hồi
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
