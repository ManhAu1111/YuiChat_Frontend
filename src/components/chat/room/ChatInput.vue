<script setup>
import { ref, computed, nextTick, watch, onMounted } from 'vue';
import { useChatStore } from '../../../stores/chatStore';
import api from '../../../services/api';
import AttachmentPreview from './AttachmentPreview.vue';
import SmartEmojiSuggestionBar from './SmartEmojiSuggestionBar.vue';
import EmojiStickerPicker from './EmojiStickerPicker.vue';
import {
  getEmojiSuggestions,
  removeVietnameseTones,
} from '../../../constants/emojiData';

const props = defineProps(['conversationId']);
const chatStore = useChatStore();

const messageText = ref('');
const isSending = ref(false);
const isFocused = ref(false);
const selectedFiles = ref([]); // { id, file, previewUrl, name, size, type, isUploading, progress }
const fileInputRef = ref(null);
const imageInputRef = ref(null);
const errorMsg = ref('');

// Trạng thái Emoji / Sticker Picker & Gợi ý từ khóa thông minh
const showEmojiPicker = ref(false);
const recentEmojis = ref([]);
const dismissedSuggestionKey = ref('');

const RECENT_EMOJI_STORAGE_KEY = 'yuichat_recent_emojis';

onMounted(async () => {
  try {
    const saved = localStorage.getItem(RECENT_EMOJI_STORAGE_KEY);
    if (saved) {
      recentEmojis.value = JSON.parse(saved);
    }
  } catch (_) {
    recentEmojis.value = [];
  }

  await chatStore.fetchStickers();
});

const recordRecentEmoji = (emoji) => {
  const list = [emoji, ...recentEmojis.value.filter((item) => item !== emoji)].slice(0, 16);
  recentEmojis.value = list;
  try {
    localStorage.setItem(RECENT_EMOJI_STORAGE_KEY, JSON.stringify(list));
  } catch (_) {}
};

// Tính toán gợi ý Emoji & Hình Sticker theo nội dung đang gõ
const rawSuggestion = computed(() => getEmojiSuggestions(messageText.value));

const activeSuggestion = computed(() => {
  if (!rawSuggestion.value) return null;
  const key = `${rawSuggestion.value.id}:${rawSuggestion.value.matchedKeyword}`;
  if (dismissedSuggestionKey.value === key) return null;
  return rawSuggestion.value;
});

watch(messageText, (newVal) => {
  if (!newVal || !newVal.trim()) {
    dismissedSuggestionKey.value = '';
  }
});

const dismissSuggestion = () => {
  if (rawSuggestion.value) {
    dismissedSuggestionKey.value = `${rawSuggestion.value.id}:${rawSuggestion.value.matchedKeyword}`;
  }
};

// Danh sách Sticker từ DB khớp với nội dung người dùng đang gõ
const suggestedDynamicStickers = computed(() => {
  const text = removeVietnameseTones(messageText.value.trim());
  if (text.length < 2 || !chatStore.stickerPacks?.length) return [];

  const words = text.split(/\s+/).slice(-6).join(' ');
  const matched = [];
  const seenIds = new Set();

  for (const pack of chatStore.stickerPacks) {
    for (const st of pack.stickers || []) {
      const kws = Array.isArray(st.keywords) ? st.keywords : [];
      const hit = kws.some((kw) => {
        const kwNorm = removeVietnameseTones(kw);
        return kwNorm && (words.includes(kwNorm) || text.endsWith(kwNorm));
      });
      if (hit && !seenIds.has(st.id)) {
        seenIds.add(st.id);
        matched.push(st);
      }
      if (matched.length >= 4) return matched;
    }
  }
  return matched;
});

const sendDynamicSticker = async (sticker, sendWithCurrentText = false) => {
  if (!props.conversationId || !sticker) return;
  showEmojiPicker.value = false;

  const currentText = messageText.value.trim();
  if (sendWithCurrentText && currentText) {
    messageText.value = '';
    chatStore.broadcastTyping(props.conversationId, false);
    nextTick(() => {
      const el = document.getElementById('chat-message-input');
      if (el) el.style.height = 'auto';
    });
    try {
      await chatStore.sendMessage(props.conversationId, currentText);
      await chatStore.sendStickerMessage(props.conversationId, sticker);
    } catch (err) {
      errorMsg.value = 'Không thể gửi nhãn dán. Thử lại sau!';
    }
    return;
  }

  try {
    await chatStore.sendStickerMessage(props.conversationId, sticker);
  } catch (err) {
    errorMsg.value = 'Không thể gửi nhãn dán. Thử lại sau!';
  }
};

// Chèn Emoji vào vị trí con trỏ của ô nhập tin nhắn
const insertEmojiAtCursor = (emoji) => {
  recordRecentEmoji(emoji);
  const el = document.getElementById('chat-message-input');
  if (!el) {
    messageText.value += emoji;
    return;
  }

  const start = el.selectionStart ?? messageText.value.length;
  const end = el.selectionEnd ?? messageText.value.length;
  const before = messageText.value.slice(0, start);
  const after = messageText.value.slice(end);

  const needSpace = before.length > 0 && !/\s$/.test(before);
  const inserted = (needSpace ? ' ' : '') + emoji;

  messageText.value = before + inserted + after;

  nextTick(() => {
    el.focus();
    const newCursorPos = start + inserted.length;
    el.setSelectionRange(newCursorPos, newCursorPos);
    autoResize(el);
  });
};

// Gửi nhanh Hình Sticker / Jumbo Emoji ngay lập tức vào phòng chat
const sendQuickStickerOrEmoji = async (emojiChar, sendWithCurrentText = false) => {
  if (!props.conversationId) return;
  recordRecentEmoji(emojiChar);
  showEmojiPicker.value = false;

  const currentText = messageText.value.trim();

  if (sendWithCurrentText && currentText) {
    messageText.value = '';
    chatStore.broadcastTyping(props.conversationId, false);
    nextTick(() => {
      const el = document.getElementById('chat-message-input');
      if (el) el.style.height = 'auto';
    });

    try {
      await chatStore.sendMessage(props.conversationId, currentText);
      await chatStore.sendMessage(props.conversationId, emojiChar);
    } catch (err) {
      errorMsg.value = 'Không thể gửi tin nhắn. Thử lại sau!';
      console.error(err);
    }
    return;
  }

  try {
    await chatStore.sendMessage(props.conversationId, emojiChar);
  } catch (err) {
    errorMsg.value = 'Không thể gửi biểu tượng. Thử lại sau!';
    console.error(err);
  }
};

let typingTimeout = null;

const handleInput = (event) => {
  autoResize(event);

  if (!typingTimeout && messageText.value.trim().length > 0) {
    chatStore.broadcastTyping(props.conversationId, true);
    typingTimeout = setTimeout(() => {
      typingTimeout = null;
    }, 2000);
  } else if (messageText.value.trim().length === 0) {
    chatStore.broadcastTyping(props.conversationId, false);
    if (typingTimeout) {
      clearTimeout(typingTimeout);
      typingTimeout = null;
    }
  }
};

const autoResize = (event) => {
  const el = event.target || event;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = el.scrollHeight + 'px';
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_IMAGES = 9;
const MAX_FILES = 3;

const openFilePicker = () => fileInputRef.value?.click();
const openImagePicker = () => imageInputRef.value?.click();

const onFileSelected = (event) => {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;
  errorMsg.value = '';

  let currentType =
    selectedFiles.value.length > 0
      ? selectedFiles.value[0].type.startsWith('image/')
        ? 'image'
        : 'file'
      : null;

  for (const file of files) {
    const isImage = file.type.startsWith('image/');
    const fileType = isImage ? 'image' : 'file';

    if (currentType && currentType !== fileType) {
      errorMsg.value = 'Không thể gửi ảnh và file cùng lúc.';
      continue;
    }
    currentType = fileType;

    const maxSize = isImage ? MAX_IMAGE_SIZE : MAX_FILE_SIZE;
    if (file.size > maxSize) {
      errorMsg.value = isImage ? 'Ảnh không được vượt quá 10MB.' : 'File không được vượt quá 50MB.';
      continue;
    }

    if (isImage && selectedFiles.value.length >= MAX_IMAGES) {
      errorMsg.value = `Tối đa ${MAX_IMAGES} ảnh một lần.`;
      break;
    }
    if (!isImage && selectedFiles.value.length >= MAX_FILES) {
      errorMsg.value = `Tối đa ${MAX_FILES} file một lần.`;
      break;
    }

    const previewUrl = isImage ? URL.createObjectURL(file) : null;
    selectedFiles.value.push({
      id: Date.now() + Math.random(),
      file,
      previewUrl,
      name: file.name,
      size: file.size,
      type: file.type,
      isUploading: false,
      progress: 0,
    });
  }

  event.target.value = '';

  nextTick(() => {
    document.getElementById('chat-message-input')?.focus();
  });
};

const removeFile = (index) => {
  const file = selectedFiles.value[index];
  if (file?.previewUrl) {
    URL.revokeObjectURL(file.previewUrl);
  }
  selectedFiles.value.splice(index, 1);
  if (selectedFiles.value.length === 0) {
    errorMsg.value = '';
  }
};

const uploadFile = async (fileObj) => {
  const formData = new FormData();
  formData.append('file', fileObj.file);
  formData.append('context', fileObj.type.startsWith('image/') ? 'image' : 'file');

  fileObj.isUploading = true;

  try {
    const response = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        fileObj.progress = Math.round((e.loaded * 100) / (e.total || 1));
      },
    });
    return response.data;
  } finally {
    fileObj.isUploading = false;
  }
};

const sendMessage = async () => {
  const hasText = messageText.value.trim();
  const hasFiles = selectedFiles.value.length > 0;
  if ((!hasText && !hasFiles) || isSending.value) return;

  const isUploadingAny = selectedFiles.value.some((f) => f.isUploading);
  if (isUploadingAny) return;

  errorMsg.value = '';

  if (hasFiles) {
    isSending.value = true;
    try {
      const uploadPromises = selectedFiles.value.map((fileObj) => uploadFile(fileObj));
      const results = await Promise.all(uploadPromises);

      const attachments = results.map((res) => ({
        file_url: res.url,
        file_name: res.file_name,
        file_type: res.file_type,
        file_size: res.file_size,
      }));

      const msgType = selectedFiles.value[0].type.startsWith('image/') ? 'image' : 'file';

      await chatStore.sendFileMessage(props.conversationId, {
        attachments,
        content: hasText || null,
        msgType,
      });

      messageText.value = '';
      chatStore.broadcastTyping(props.conversationId, false);
      if (typingTimeout) {
        clearTimeout(typingTimeout);
        typingTimeout = null;
      }

      selectedFiles.value.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
      selectedFiles.value = [];

      setTimeout(() => {
        const el = document.getElementById('chat-message-input');
        if (el) {
          el.style.height = 'auto';
          const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
          if (!isMobile) el.focus();
        }
      }, 50);
    } catch (err) {
      errorMsg.value = 'Không thể gửi file. Thử lại sau!';
      console.error(err);
    } finally {
      isSending.value = false;
    }
  } else {
    const content = messageText.value;
    messageText.value = '';
    chatStore.broadcastTyping(props.conversationId, false);
    if (typingTimeout) {
      clearTimeout(typingTimeout);
      typingTimeout = null;
    }

    nextTick(() => {
      const el = document.getElementById('chat-message-input');
      if (el) {
        el.style.height = 'auto';
        const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
        if (!isMobile) el.focus();
      }
    });

    chatStore.sendMessage(props.conversationId, content).catch((err) => {
      errorMsg.value = 'Không thể gửi. Thử lại sau!';
      console.error(err);
    });
  }
};

const handleEnter = (event) => {
  const isMobile = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;

  if (!isMobile) {
    if (event.shiftKey) return;
    event.preventDefault();
    sendMessage();
  }
};
</script>

<template>
  <div
    class="flex-shrink-0 transition-colors duration-300 pb-4 pt-2 px-4 relative z-20"
    style="background: linear-gradient(to top, var(--bg-primary) 30%, transparent);"
  >
    <!-- Thông báo lỗi -->
    <p v-if="errorMsg" class="px-2 pb-2 text-xs text-red-500 font-medium">{{ errorMsg }}</p>

    <!-- Thanh gợi ý Emoji & Sticker thông minh -->
    <SmartEmojiSuggestionBar
      :suggestion="activeSuggestion"
      :dynamicStickers="suggestedDynamicStickers"
      @dismiss="dismissSuggestion"
      @send-dynamic-sticker="sendDynamicSticker"
      @send-quick-emoji="sendQuickStickerOrEmoji"
      @insert-emoji="insertEmojiAtCursor"
    />

    <!-- Bảng chọn Emoji & Sticker đầy đủ -->
    <EmojiStickerPicker
      :isOpen="showEmojiPicker"
      :recentEmojis="recentEmojis"
      @close="showEmojiPicker = false"
      @send-dynamic-sticker="sendDynamicSticker"
      @send-quick-emoji="sendQuickStickerOrEmoji"
      @insert-emoji="insertEmojiAtCursor"
    />

    <!-- Command Bar Container -->
    <div
      class="flex flex-col transition-all duration-300 rounded-[24px] overflow-hidden"
      :style="
        isFocused
          ? 'background: var(--bg-primary); border: 1px solid var(--accent-color); box-shadow: 0 4px 20px rgba(0,0,0,0.1);'
          : 'background: var(--bg-secondary); border: 1px solid var(--border-color);'
      "
    >
      <!-- Preview file đã chọn -->
      <div v-if="selectedFiles.length > 0" class="flex overflow-x-auto px-2 py-2 gap-2 scrollbar-hide">
        <AttachmentPreview
          v-for="(file, index) in selectedFiles"
          :key="file.id"
          :file="file"
          @remove="removeFile(index)"
        />
      </div>

      <!-- Input row -->
      <div class="flex items-end gap-2 px-2 py-2">
        <!-- Hidden file/image inputs -->
        <input
          ref="imageInputRef"
          type="file"
          class="hidden"
          accept="image/jpeg,image/png,image/gif,image/webp"
          multiple
          @change="onFileSelected"
        />
        <input
          ref="fileInputRef"
          type="file"
          class="hidden"
          accept="application/pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.7z,.txt,.csv"
          multiple
          @change="onFileSelected"
        />

        <!-- Action Buttons (Left) -->
        <div class="flex items-center pb-[2px]">
          <button
            type="button"
            id="chat-emoji-picker-btn"
            @click.stop="showEmojiPicker = !showEmojiPicker"
            :disabled="isSending"
            class="yui-icon-btn w-9 h-9"
            :class="{ 'yui-icon-btn-active': showEmojiPicker }"
            aria-label="Chọn Emoji & Sticker"
            title="Chọn Emoji & Sticker"
          >
            <svg class="w-[21px] h-[21px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </button>

          <button
            @click="openImagePicker"
            :disabled="isSending"
            class="yui-icon-btn w-9 h-9"
            aria-label="Đính kèm ảnh"
          >
            <svg class="w-[20px] h-[20px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </button>

          <button
            @click="openFilePicker"
            :disabled="isSending"
            class="yui-icon-btn w-9 h-9"
            aria-label="Đính kèm tệp"
          >
            <svg class="w-[20px] h-[20px]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.8"
                d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
              />
            </svg>
          </button>
        </div>

        <!-- Message input -->
        <div class="flex-1 min-w-0 pb-[4px]">
          <textarea
            id="chat-message-input"
            v-model="messageText"
            @keydown.enter="handleEnter"
            @input="handleInput"
            :placeholder="selectedFiles.length > 0 ? `Đã chọn ${selectedFiles.length} tệp đính kèm...` : 'Nhập tin nhắn (VD: chúc mừng sinh nhật)...'"
            class="w-full bg-transparent px-2 py-1.5 text-[15px] outline-none resize-none scrollbar-hide"
            rows="1"
            style="color: var(--text-primary); max-height: 120px;"
            @focus="isFocused = true"
            @blur="isFocused = false"
            :disabled="isSending"
          ></textarea>
        </div>

        <!-- Nút gửi (Right) -->
        <div class="pb-[3px] pr-1">
          <Transition name="send-fade">
            <button
              v-if="messageText.trim() || selectedFiles.length > 0"
              @click="sendMessage"
              :disabled="isSending || selectedFiles.some((f) => f.isUploading)"
              id="chat-send-btn"
              class="flex items-center justify-center w-8 h-8 rounded-full transition-all active:scale-90 disabled:opacity-50 shadow-sm"
              style="background: var(--accent-color);"
              aria-label="Gửi"
            >
              <svg v-if="isSending" class="w-[18px] h-[18px] text-white animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <svg v-else class="w-[16px] h-[16px] text-white ml-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 19V5M5 12l7-7 7 7" />
              </svg>
            </button>
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.send-fade-enter-active,
.send-fade-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.send-fade-enter-from,
.send-fade-leave-to {
  opacity: 0;
  transform: scale(0.7);
}
</style>
