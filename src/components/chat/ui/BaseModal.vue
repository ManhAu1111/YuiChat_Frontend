<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  isOpen: { type: Boolean, default: true },
  title: { type: String, default: '' },
  size: {
    type: String,
    default: 'md', // 'sm' | 'md' | 'lg'
  },
  hideHeader: { type: Boolean, default: false },
  closeOnBackdrop: { type: Boolean, default: true },
  zIndexClass: { type: String, default: 'z-[100]' },
  bodyClass: { type: String, default: 'p-5' },
});

const emit = defineEmits(['close']);

const maxWidthClass = computed(() => {
  if (props.size === 'sm') return 'max-w-sm';
  if (props.size === 'lg') return 'max-w-lg';
  return 'max-w-md';
});

const handleBackdropClick = () => {
  if (props.closeOnBackdrop) emit('close');
};

const handleKeydown = (e) => {
  if (e.key === 'Escape' && props.isOpen) {
    emit('close');
  }
};

onMounted(() => {
  document.addEventListener('keydown', handleKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="yui-modal">
      <div
        v-if="isOpen"
        class="fixed inset-0 flex items-center justify-center p-4 backdrop-blur-sm"
        :class="zIndexClass"
        style="background: var(--overlay-bg);"
        @click.self="handleBackdropClick"
      >
        <div
          class="yui-modal-panel yui-surface w-full rounded-[24px] overflow-hidden flex flex-col max-h-[85vh] relative"
          :class="maxWidthClass"
          style="border: 1px solid var(--border-color); box-shadow: var(--shadow-modal);"
          role="dialog"
          aria-modal="true"
        >
          <!-- Unified Header -->
          <div
            v-if="!hideHeader"
            class="px-5 py-4 border-b flex items-center justify-between gap-3 flex-shrink-0"
            style="border-color: var(--border-color);"
          >
            <h2 class="text-[17px] font-semibold truncate" style="letter-spacing: -0.35px; color: var(--text-primary);">
              {{ title }}
            </h2>
            <button
              type="button"
              @click="emit('close')"
              class="yui-icon-btn w-8 h-8"
              style="background: var(--hover-bg);"
              aria-label="Đóng"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- Scrollable Body -->
          <div class="flex-1 overflow-y-auto" :class="bodyClass">
            <slot />
          </div>

          <!-- Optional Unified Footer -->
          <div
            v-if="$slots.footer"
            class="px-5 py-3.5 border-t flex items-center justify-end gap-2.5 flex-shrink-0"
            style="background: var(--bg-secondary); border-color: var(--border-color);"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
