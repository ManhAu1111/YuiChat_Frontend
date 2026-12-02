<script setup>
import { getFileUrl } from '../../../services/api';

defineProps({
  suggestion: {
    type: Object,
    default: null,
  },
  dynamicStickers: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  'dismiss',
  'send-dynamic-sticker',
  'send-quick-emoji',
  'insert-emoji',
]);
</script>

<template>
  <Transition name="yui-pop">
    <div
      v-if="suggestion"
      id="smart-emoji-suggestion-bar"
      class="yui-popover mb-2.5 rounded-2xl p-2.5 transition-all"
      style="border-color: var(--accent-color);"
    >
      <!-- Header nhỏ báo từ khóa khớp -->
      <div class="flex items-center justify-between px-1 pb-2 mb-2 border-b" style="border-color: var(--border-color);">
        <div class="flex items-center gap-1.5 text-xs font-semibold" style="color: var(--accent-color);">
          <span>✨ Gợi ý cho "{{ suggestion.matchedKeyword }}"</span>
          <span class="text-[11px] font-normal opacity-75" style="color: var(--text-secondary);">
            ({{ suggestion.label }})
          </span>
        </div>
        <button
          type="button"
          @click="emit('dismiss')"
          class="w-5 h-5 rounded-full flex items-center justify-center text-xs opacity-60 hover:opacity-100 transition-opacity"
          style="color: var(--text-secondary);"
          title="Đóng gợi ý"
        >
          ✕
        </button>
      </div>

      <div class="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <!-- Khu vực 1A: Thẻ Gửi Sticker từ Kho Sticker (nếu có kết quả khớp từ Backend) -->
        <div
          v-if="dynamicStickers.length > 0"
          class="flex items-center gap-2 pr-2 sm:border-r overflow-x-auto scrollbar-hide"
          style="border-color: var(--border-color);"
        >
          <div
            v-for="st in dynamicStickers"
            :key="'dyn_' + st.id"
            class="flex items-center gap-2 p-1.5 rounded-xl border transition-all hover:scale-[1.02] flex-shrink-0"
            style="background: var(--bg-secondary); border-color: var(--border-color);"
          >
            <img
              :src="getFileUrl(st.image_url)"
              :alt="st.code"
              class="w-12 h-12 object-contain cursor-pointer transition-transform hover:scale-110"
              @click="emit('send-dynamic-sticker', st, false)"
              title="Bấm để gửi nhãn dán ngay"
            />
            <div class="flex flex-col gap-1 pr-1">
              <button
                type="button"
                @click="emit('send-dynamic-sticker', st, false)"
                class="px-2 py-0.5 rounded-md text-[11px] font-medium text-white transition-transform active:scale-95"
                style="background: var(--accent-color);"
              >
                Gửi nhãn dán
              </button>
              <button
                type="button"
                @click="emit('send-dynamic-sticker', st, true)"
                class="px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors hover:opacity-90"
                style="color: var(--text-primary); border-color: var(--border-color); background: var(--bg-primary);"
              >
                Gửi kèm chữ
              </button>
            </div>
          </div>
        </div>

        <!-- Khu vực 1B: Thẻ Gửi Hình Sticker SVG dự phòng nếu chưa tải xong kho sticker -->
        <div
          v-else-if="suggestion.featuredStickers && suggestion.featuredStickers.length > 0"
          class="flex items-center gap-2 pr-2 sm:border-r overflow-x-auto scrollbar-hide"
          style="border-color: var(--border-color);"
        >
          <div
            v-for="sticker in suggestion.featuredStickers"
            :key="sticker.id"
            class="flex items-center gap-2 p-1.5 rounded-xl border transition-all hover:scale-[1.02] flex-shrink-0"
            style="background: var(--bg-secondary); border-color: var(--border-color);"
          >
            <div
              class="w-12 h-12 flex-shrink-0 cursor-pointer transition-transform hover:scale-110"
              v-html="sticker.svg"
              @click="emit('send-quick-emoji', sticker.emoji, false)"
              :title="`Chỉ gửi hình ${sticker.name}`"
            ></div>

            <div class="flex flex-col gap-1 pr-1">
              <span class="text-xs font-semibold leading-tight" style="color: var(--text-primary);">
                {{ sticker.name }}
              </span>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  @click="emit('send-quick-emoji', sticker.emoji, false)"
                  class="px-2 py-0.5 rounded-md text-[11px] font-medium text-white transition-transform active:scale-95"
                  style="background: var(--accent-color);"
                  :title="`Gửi ngay hình ${sticker.name}`"
                >
                  Gửi hình
                </button>
                <button
                  type="button"
                  @click="emit('send-quick-emoji', sticker.emoji, true)"
                  class="px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors hover:opacity-90"
                  style="color: var(--text-primary); border-color: var(--border-color); background: var(--bg-primary);"
                  :title="`Gửi câu đang gõ kèm hình ${sticker.name}`"
                >
                  Gửi kèm chữ
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Khu vực 2: Dãy Emoji để bấm chèn nhanh vào câu đang gõ -->
        <div class="flex-1 min-w-0">
          <div class="text-[10px] font-medium mb-1 px-1 opacity-70" style="color: var(--text-secondary);">
            Bấm để chèn vào tin nhắn:
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto scrollbar-hide py-0.5">
            <button
              v-for="emoji in suggestion.emojis"
              :key="emoji"
              type="button"
              @click="emit('insert-emoji', emoji)"
              class="w-9 h-9 rounded-xl flex items-center justify-center text-xl flex-shrink-0 transition-transform hover:scale-125 active:scale-95"
              style="background: var(--bg-secondary);"
              :title="`Chèn ${emoji} vào tin nhắn`"
            >
              {{ emoji }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>
