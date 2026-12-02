<script setup>
import { ref, computed, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';

const MUTE_OPTIONS = [
  { label: 'Trong 15 phút', duration_minutes: 15, forever: false },
  { label: 'Trong 30 phút', duration_minutes: 30, forever: false },
  { label: 'Trong 1 giờ', duration_minutes: 60, forever: false },
  { label: 'Trong 4 giờ', duration_minutes: 240, forever: false },
  { label: 'Trong 8 giờ', duration_minutes: 480, forever: false },
  { label: 'Trong 24 giờ', duration_minutes: 1440, forever: false },
  { label: 'Cho đến khi bật lại', duration_minutes: null, forever: true },
];

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  chat: { type: Object, required: true },
  title: { type: String, default: 'Cuộc hội thoại' },
  isMutedNow: { type: Boolean, default: false },
  mutedUntilLabel: { type: String, default: '' },
  position: {
    type: Object,
    default: () => ({ top: 0, left: 0, origin: 'top left' }),
  },
});

const emit = defineEmits(['close', 'select']);
const chatStore = useChatStore();

const showMuteDurations = ref(false);
const isActionLoading = ref(false);

const pinnedCount = computed(() => chatStore.conversations.filter((c) => c.is_pinned).length);

watch(
  () => props.isOpen,
  (open) => {
    if (open) showMuteDurations.value = false;
  }
);

const handleTogglePin = async () => {
  if (isActionLoading.value) return;
  isActionLoading.value = true;
  try {
    await chatStore.togglePinConversation(props.chat.id);
    emit('close');
  } catch (error) {
    alert(error.response?.data?.message || error.message || 'Không thể ghim cuộc hội thoại.');
  } finally {
    isActionLoading.value = false;
  }
};

const handleMuteOption = async (opt) => {
  if (isActionLoading.value) return;
  isActionLoading.value = true;
  try {
    await chatStore.muteConversation(props.chat.id, {
      mute: true,
      duration_minutes: opt.duration_minutes,
      forever: opt.forever,
    });
    emit('close');
    showMuteDurations.value = false;
  } catch (error) {
    alert(error.response?.data?.message || 'Không thể tắt thông báo.');
  } finally {
    isActionLoading.value = false;
  }
};

const handleUnmute = async () => {
  if (isActionLoading.value) return;
  isActionLoading.value = true;
  try {
    await chatStore.muteConversation(props.chat.id, { mute: false });
    emit('close');
  } catch (error) {
    alert(error.response?.data?.message || 'Không thể bật lại thông báo.');
  } finally {
    isActionLoading.value = false;
  }
};
</script>

<template>
  <Teleport to="body">
    <div
      v-if="isOpen"
      class="fixed inset-0 z-[100]"
      @click="emit('close')"
      @contextmenu.prevent="emit('close')"
    >
      <Transition name="yui-pop" appear>
        <div
          v-if="isOpen"
          @click.stop
          class="yui-popover fixed w-[264px] rounded-2xl overflow-hidden"
          :style="{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transformOrigin: position.origin,
          }"
        >
          <!-- Header gọn -->
          <div class="px-3.5 py-2.5 border-b flex items-center justify-between gap-2" style="border-color: var(--border-color);">
            <div class="min-w-0">
              <h3 class="text-[13px] font-semibold truncate">{{ title }}</h3>
              <p v-if="isMutedNow" class="text-[11px] truncate" style="color: var(--text-secondary);">
                🔕 {{ mutedUntilLabel }}
              </p>
            </div>
            <button @click="emit('close')" class="yui-icon-btn w-6 h-6 text-xs" aria-label="Đóng">
              ✕
            </button>
          </div>

          <!-- Options List -->
          <div class="p-1.5 space-y-0.5 max-h-[65vh] overflow-y-auto">
            <button @click="handleTogglePin" :disabled="isActionLoading" class="yui-menu-item justify-between">
              <span class="flex items-center gap-2">
                <span>📌</span>
                <span>{{ chat.is_pinned ? 'Bỏ ghim hội thoại' : 'Ghim hội thoại' }}</span>
              </span>
              <span class="text-[11px]" style="color: var(--text-secondary);">{{ pinnedCount }}/5</span>
            </button>

            <button
              v-if="isMutedNow"
              @click="handleUnmute"
              :disabled="isActionLoading"
              class="yui-menu-item"
              style="color: var(--accent-color);"
            >
              <span>🔔</span>
              <span>Bật lại thông báo</span>
            </button>

            <div v-else>
              <button @click="showMuteDurations = !showMuteDurations" class="yui-menu-item justify-between">
                <span class="flex items-center gap-2">
                  <span>🔕</span>
                  <span>Tắt thông báo</span>
                </span>
                <span class="text-[10px]" style="color: var(--text-secondary);">{{ showMuteDurations ? '▲' : '▼' }}</span>
              </button>

              <Transition name="yui-accordion">
                <div
                  v-if="showMuteDurations"
                  class="mt-0.5 ml-3 pl-2.5 border-l space-y-0.5 py-1"
                  style="border-color: var(--border-color);"
                >
                  <button
                    v-for="opt in MUTE_OPTIONS"
                    :key="opt.label"
                    @click="handleMuteOption(opt)"
                    :disabled="isActionLoading"
                    class="yui-menu-item py-1.5 px-2.5 text-xs rounded-lg"
                  >
                    {{ opt.label }}
                  </button>
                </div>
              </Transition>
            </div>

            <button @click="emit('select', chat.id); emit('close')" class="yui-menu-item">
              <span>💬</span>
              <span>Mở cuộc trò chuyện</span>
            </button>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
