<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import { getFileUrl } from '../../../services/api';
import {
  EMOJI_CATEGORIES,
  CUSTOM_STICKER_SVGS,
  removeVietnameseTones,
} from '../../../constants/emojiData';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  recentEmojis: {
    type: Array,
    default: () => [],
  },
});

const emit = defineEmits([
  'close',
  'send-dynamic-sticker',
  'send-quick-emoji',
  'insert-emoji',
]);

const chatStore = useChatStore();

const pickerMode = ref('sticker'); // 'emoji' | 'sticker'
const activeEmojiTab = ref('celebration');
const activeStickerPackId = ref(null);
const searchQuery = ref('');
const pickerRef = ref(null);

const allFeaturedStickers = computed(() => Object.values(CUSTOM_STICKER_SVGS));

watch(
  () => chatStore.stickerPacks,
  (packs) => {
    if (packs?.length > 0 && !activeStickerPackId.value) {
      activeStickerPackId.value = packs[0].id;
    }
  },
  { immediate: true }
);

const handleClickOutside = (e) => {
  if (!props.isOpen) return;
  if (e.target.closest?.('#chat-emoji-picker-btn')) return;
  if (pickerRef.value && !pickerRef.value.contains(e.target)) {
    emit('close');
  }
};

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});

const filteredPickerStickers = computed(() => {
  const packs = chatStore.stickerPacks || [];
  if (packs.length === 0) return [];

  const q = removeVietnameseTones(searchQuery.value.trim());
  if (q) {
    const results = [];
    for (const pack of packs) {
      for (const st of pack.stickers || []) {
        const kws = Array.isArray(st.keywords) ? st.keywords.join(' ') : '';
        if (removeVietnameseTones(`${st.code} ${kws} ${pack.name}`).includes(q)) {
          results.push(st);
        }
      }
    }
    return results;
  }

  const currentPack = packs.find((p) => p.id === activeStickerPackId.value) || packs[0];
  return currentPack?.stickers || [];
});

const filteredPickerEmojis = computed(() => {
  const q = removeVietnameseTones(searchQuery.value.trim());
  if (q) {
    const results = [];
    const seen = new Set();
    for (const cat of EMOJI_CATEGORIES) {
      for (const item of cat.items) {
        if (!seen.has(item.emoji) && (removeVietnameseTones(item.tags).includes(q) || item.emoji.includes(q))) {
          seen.add(item.emoji);
          results.push(item.emoji);
        }
      }
    }
    return results;
  }

  const currentCat = EMOJI_CATEGORIES.find((c) => c.id === activeEmojiTab.value) || EMOJI_CATEGORIES[0];
  return currentCat.items.map((i) => i.emoji);
});
</script>

<template>
  <Transition name="yui-pop">
    <div
      v-if="isOpen"
      ref="pickerRef"
      id="chat-emoji-picker-popover"
      class="yui-popover absolute bottom-full left-4 mb-2 w-[340px] sm:w-[390px] rounded-2xl overflow-hidden z-40"
    >
      <!-- Chuyển chế độ Emoji / Sticker -->
      <div class="flex items-center gap-1 p-2 border-b" style="border-color: var(--border-color); background: var(--bg-secondary);">
        <button
          type="button"
          @click="pickerMode = 'sticker'"
          class="flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all"
          :style="pickerMode === 'sticker' ? 'background: var(--bg-primary); color: var(--accent-color); box-shadow: 0 1px 4px rgba(0,0,0,0.08);' : 'color: var(--text-secondary);'"
        >
          🎨 Kho Sticker ({{ chatStore.stickerPacks.length }})
        </button>
        <button
          type="button"
          @click="pickerMode = 'emoji'"
          class="flex-1 py-1.5 rounded-xl text-xs font-semibold transition-all"
          :style="pickerMode === 'emoji' ? 'background: var(--bg-primary); color: var(--accent-color); box-shadow: 0 1px 4px rgba(0,0,0,0.08);' : 'color: var(--text-secondary);'"
        >
          😊 Emoji
        </button>
      </div>

      <!-- Thanh tìm kiếm Emoji / Sticker bằng tiếng Việt -->
      <div class="p-2.5 border-b" style="border-color: var(--border-color);">
        <div
          class="flex items-center gap-2 px-3 py-1.5 rounded-xl border"
          style="background: var(--bg-secondary); border-color: var(--border-color);"
        >
          <span class="text-xs opacity-60">🔍</span>
          <input
            v-model="searchQuery"
            type="text"
            :placeholder="pickerMode === 'sticker' ? 'Tìm sticker (VD: sinh nhật, mèo, trà sữa...)' : 'Tìm emoji (VD: bánh sinh nhật, tim, cười...)'"
            class="w-full bg-transparent text-xs outline-none"
            style="color: var(--text-primary);"
          />
          <button
            v-if="searchQuery"
            type="button"
            @click="searchQuery = ''"
            class="text-xs opacity-60 hover:opacity-100"
            style="color: var(--text-secondary);"
          >
            ✕
          </button>
        </div>
      </div>

      <!-- CHẾ ĐỘ 1: KHO STICKER TỪ BACKEND -->
      <template v-if="pickerMode === 'sticker'">
        <div
          v-if="!searchQuery && chatStore.stickerPacks.length > 0"
          class="flex items-center gap-1.5 px-2.5 py-1.5 border-b overflow-x-auto scrollbar-hide"
          style="border-color: var(--border-color); background: var(--bg-secondary);"
        >
          <button
            v-for="pack in chatStore.stickerPacks"
            :key="pack.id"
            type="button"
            @click="activeStickerPackId = pack.id"
            class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-medium flex-shrink-0 transition-all"
            :style="activeStickerPackId === pack.id ? 'background: var(--bg-primary); color: var(--accent-color); box-shadow: 0 1px 4px rgba(0,0,0,0.08);' : 'color: var(--text-secondary); opacity: 0.75;'"
          >
            <img v-if="pack.thumbnail_url" :src="getFileUrl(pack.thumbnail_url)" class="w-5 h-5 object-contain" />
            <span>{{ pack.name }}</span>
          </button>
        </div>

        <div class="p-3 max-h-[280px] overflow-y-auto">
          <div v-if="chatStore.isLoadingStickers" class="py-8 text-center text-xs opacity-60">
            Đang tải kho sticker...
          </div>
          <div v-else-if="filteredPickerStickers.length > 0" class="grid grid-cols-4 gap-2.5">
            <button
              v-for="st in filteredPickerStickers"
              :key="st.id"
              type="button"
              @click="emit('send-dynamic-sticker', st, false)"
              class="p-2 rounded-2xl border flex items-center justify-center transition-all hover:scale-105 active:scale-95"
              style="background: var(--bg-secondary); border-color: var(--border-color);"
              :title="(st.keywords && st.keywords[0]) || st.code"
            >
              <img :src="getFileUrl(st.image_url)" :alt="st.code" class="w-14 h-14 object-contain" loading="lazy" />
            </button>
          </div>
          <p v-else class="text-xs text-center py-6 opacity-60" style="color: var(--text-secondary);">
            Không tìm thấy nhãn dán phù hợp.
          </p>
        </div>
      </template>

      <!-- CHẾ ĐỘ 2: EMOJI -->
      <template v-else>
        <!-- Các tab danh mục Emoji -->
        <div
          v-if="!searchQuery"
          class="flex items-center justify-around px-2 py-1.5 border-b"
          style="border-color: var(--border-color); background: var(--bg-secondary);"
        >
          <button
            v-for="cat in EMOJI_CATEGORIES"
            :key="cat.id"
            type="button"
            @click="activeEmojiTab = cat.id"
            class="px-2.5 py-1 rounded-lg text-base transition-all"
            :class="activeEmojiTab === cat.id ? 'scale-110 shadow-sm' : 'opacity-65 hover:opacity-100'"
            :style="activeEmojiTab === cat.id ? 'background: var(--bg-primary);' : ''"
            :title="cat.name"
          >
            {{ cat.icon }}
          </button>
        </div>

        <!-- Nội dung cuộn của Emoji Picker -->
        <div class="p-2.5 max-h-[280px] overflow-y-auto space-y-3">
          <!-- Khu vực Hình Sticker Lớn Gửi Nhanh -->
          <div v-if="!searchQuery && activeEmojiTab === 'celebration'">
            <div class="text-[11px] font-semibold mb-1.5 px-1" style="color: var(--text-secondary);">
              Hình Sticker nổi bật (Bấm để gửi hình lớn)
            </div>
            <div class="grid grid-cols-4 gap-2">
              <button
                v-for="sticker in allFeaturedStickers"
                :key="sticker.id"
                type="button"
                @click="emit('send-quick-emoji', sticker.emoji, false)"
                class="flex flex-col items-center p-1.5 rounded-xl border transition-all hover:scale-105"
                style="background: var(--bg-secondary); border-color: var(--border-color);"
                :title="`Gửi hình ${sticker.name}`"
              >
                <div class="w-11 h-11" v-html="sticker.svg"></div>
                <span class="text-[10px] mt-1 font-medium truncate w-full text-center" style="color: var(--text-primary);">
                  {{ sticker.name }}
                </span>
              </button>
            </div>
          </div>

          <!-- Emoji dùng gần đây -->
          <div v-if="!searchQuery && recentEmojis.length > 0">
            <div class="text-[11px] font-semibold mb-1 px-1" style="color: var(--text-secondary);">
              Dùng gần đây
            </div>
            <div class="grid grid-cols-8 gap-1">
              <button
                v-for="emoji in recentEmojis"
                :key="'recent_' + emoji"
                type="button"
                @click="emit('insert-emoji', emoji)"
                class="w-9 h-9 rounded-lg flex items-center justify-center text-xl hover:scale-125 transition-transform"
                title="Chèn vào tin nhắn"
              >
                {{ emoji }}
              </button>
            </div>
          </div>

          <!-- Danh sách Emoji theo danh mục hoặc kết quả tìm kiếm -->
          <div>
            <div class="text-[11px] font-semibold mb-1 px-1" style="color: var(--text-secondary);">
              {{
                searchQuery
                  ? `Kết quả tìm kiếm (${filteredPickerEmojis.length})`
                  : EMOJI_CATEGORIES.find((c) => c.id === activeEmojiTab)?.name
              }}
            </div>
            <div v-if="filteredPickerEmojis.length > 0" class="grid grid-cols-8 gap-1">
              <button
                v-for="emoji in filteredPickerEmojis"
                :key="emoji"
                type="button"
                @click="emit('insert-emoji', emoji)"
                class="w-9 h-9 rounded-lg flex items-center justify-center text-xl hover:scale-125 transition-transform"
                :title="`Chèn ${emoji}`"
              >
                {{ emoji }}
              </button>
            </div>
            <p v-else class="text-xs text-center py-4 opacity-60" style="color: var(--text-secondary);">
              Không tìm thấy biểu tượng phù hợp.
            </p>
          </div>
        </div>
      </template>
    </div>
  </Transition>
</template>
