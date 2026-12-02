import { defineStore } from 'pinia';
import api from '../services/api';
import { useChatStore } from './chatStore';
import { useAuthStore } from './auth';

const STORAGE_KEY = 'yuichat_extracted_tasks_v1';

// Các mẫu từ khóa tiếng Việt / tiếng Anh thường chỉ hành động hoặc nhiệm vụ cần thực hiện
const TASK_TRIGGER_PATTERNS = [
  /\b(nhớ|đừng quên|nhắc|cần|phải|nộp|hoàn thành|làm xong|chuẩn bị|kiểm tra|gửi lại|cập nhật|sửa|fix|review|báo cáo|họp|deadline|hạn|trước\s+\d|vào\s+lúc|todo|task)\b/i,
];

const DEADLINE_PATTERNS = [
  { regex: /\b(hôm nay|tối nay|chiều nay|sáng nay|trong ngày)\b/i, extract: (m) => m[0] },
  { regex: /\b(ngày mai|sáng mai|chiều mai|tối mai)\b/i, extract: (m) => m[0] },
  { regex: /\b(tuần này|cuối tuần|tuần sau|tháng này)\b/i, extract: (m) => m[0] },
  { regex: /\b(trước\s+\d{1,2}[:h]\d{0,2}|\d{1,2}[:h]\d{2}|trước\s+thứ\s+\d|thứ\s+[2-7]|chủ nhật)\b/i, extract: (m) => m[0] },
  { regex: /\b(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\b/, extract: (m) => m[0] },
];

function loadSavedTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors
  }
}

function detectDeadline(text) {
  for (const item of DEADLINE_PATTERNS) {
    const match = text.match(item.regex);
    if (match) {
      const value = item.extract(match).trim();
      return value.charAt(0).toUpperCase() + value.slice(1);
    }
  }
  return null;
}

function cleanTaskTitle(content) {
  const firstLine = content.split(/\r?\n/).map((l) => l.trim()).find(Boolean) || content.trim();
  const trimmed = firstLine.replace(/\s+/g, ' ').trim();
  return trimmed.length > 110 ? trimmed.slice(0, 107) + '...' : trimmed;
}

function getConversationDisplayName(conv, myUserId) {
  if (!conv) return 'Cuộc trò chuyện';
  if (conv.is_group) return conv.name || 'Nhóm chat';
  const other = conv.participants?.find((p) => Number(p.user_id) !== Number(myUserId));
  return other?.user?.name || 'Cuộc trò chuyện';
}

function getSenderName(msg, conv, myUserId) {
  if (Number(msg.sender_id) === Number(myUserId)) return 'Bạn';
  if (msg.sender?.name) return msg.sender.name;
  const participant = conv?.participants?.find((p) => Number(p.user_id) === Number(msg.sender_id));
  return participant?.user?.name || 'Thành viên';
}

export const useTaskStore = defineStore('tasks', {
  state: () => ({
    tasks: loadSavedTasks(),
    isExtracting: false,
    lastExtractedAt: null,
  }),

  getters: {
    pendingCount: (state) => state.tasks.filter((t) => !t.is_done).length,
    completedCount: (state) => state.tasks.filter((t) => t.is_done).length,
    sortedTasks: (state) => {
      return [...state.tasks].sort((a, b) => {
        if (a.is_done !== b.is_done) return a.is_done ? 1 : -1;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    },
  },

  actions: {
    save() {
      persistTasks(this.tasks);
    },

    toggleTask(taskId) {
      const target = this.tasks.find((t) => t.id === taskId);
      if (!target) return;
      target.is_done = !target.is_done;
      target.completed_at = target.is_done ? new Date().toISOString() : null;
      this.save();
    },

    deleteTask(taskId) {
      this.tasks = this.tasks.filter((t) => t.id !== taskId);
      this.save();
    },

    clearCompleted() {
      this.tasks = this.tasks.filter((t) => !t.is_done);
      this.save();
    },

    addManualTask({ title, deadline = null, conversationId = null, conversationName = null }) {
      const cleaned = (title || '').trim();
      if (!cleaned) return null;

      const task = {
        id: `task_manual_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: cleaned,
        deadline: (deadline || '').trim() || null,
        is_done: false,
        source_type: 'manual',
        conversation_id: conversationId,
        conversation_name: conversationName,
        sender_name: 'Bạn',
        source_message_id: null,
        source_excerpt: null,
        created_at: new Date().toISOString(),
        completed_at: null,
      };

      this.tasks.unshift(task);
      this.save();
      return task;
    },

    createTaskFromMessage(msg, conversation = null) {
      if (!msg) return null;
      const authStore = useAuthStore();
      const myId = authStore.user?.id;
      const msgId = String(msg._id || msg.id || '');
      const existing = msgId ? this.tasks.find((t) => t.source_message_id === msgId) : null;
      if (existing) return existing;

      const rawText = (msg.content || '').trim();
      if (!rawText) return null;

      const task = {
        id: `task_msg_${msgId || Date.now()}`,
        title: cleanTaskTitle(rawText),
        deadline: detectDeadline(rawText),
        is_done: false,
        source_type: 'extracted',
        conversation_id: conversation?.id ?? msg.conversation_id ?? null,
        conversation_name: getConversationDisplayName(conversation, myId),
        sender_name: getSenderName(msg, conversation, myId),
        source_message_id: msgId || null,
        source_excerpt: rawText.length > 160 ? rawText.slice(0, 157) + '...' : rawText,
        created_at: msg.created_at || new Date().toISOString(),
        completed_at: null,
      };

      this.tasks.unshift(task);
      this.save();
      return task;
    },

    async extractTasksFromConversations(targetConversationId = null) {
      if (this.isExtracting) return 0;
      this.isExtracting = true;

      const chatStore = useChatStore();
      const authStore = useAuthStore();
      const myId = authStore.user?.id;
      let addedCount = 0;

      try {
        if (!chatStore.conversations.length) {
          await chatStore.fetchConversations();
        }

        const targetConvs = targetConversationId
          ? chatStore.conversations.filter((c) => c.id === targetConversationId)
          : chatStore.conversations.slice(0, 10);

        const existingMsgIds = new Set(
          this.tasks.map((t) => t.source_message_id).filter(Boolean)
        );
        const existingTitles = new Set(
          this.tasks.map((t) => t.title.toLowerCase().trim())
        );

        for (const conv of targetConvs) {
          let messages = chatStore.messagesCache[conv.id];
          if (!messages || !messages.length) {
            try {
              const res = await api.get(`/conversations/${conv.id}/messages`);
              messages = Array.isArray(res.data) ? res.data : res.data?.data || [];
            } catch {
              messages = conv.last_message ? [conv.last_message] : [];
            }
          }

          for (const msg of messages) {
            if (!msg || msg.is_recalled || msg.deleted_at || msg.type !== 'text') continue;
            const text = (msg.content || '').trim();
            if (text.length < 8) continue;

            const isTaskLike = TASK_TRIGGER_PATTERNS.some((pattern) => pattern.test(text));
            if (!isTaskLike) continue;

            const msgId = String(msg._id || msg.id || '');
            const title = cleanTaskTitle(text);
            if ((msgId && existingMsgIds.has(msgId)) || existingTitles.has(title.toLowerCase())) {
              continue;
            }

            const newTask = {
              id: `task_ext_${msgId || Date.now()}_${addedCount}`,
              title,
              deadline: detectDeadline(text),
              is_done: false,
              source_type: 'extracted',
              conversation_id: conv.id,
              conversation_name: getConversationDisplayName(conv, myId),
              sender_name: getSenderName(msg, conv, myId),
              source_message_id: msgId || null,
              source_excerpt: text.length > 160 ? text.slice(0, 157) + '...' : text,
              created_at: msg.created_at || new Date().toISOString(),
              completed_at: null,
            };

            this.tasks.unshift(newTask);
            if (msgId) existingMsgIds.add(msgId);
            existingTitles.add(title.toLowerCase());
            addedCount += 1;
          }
        }

        this.lastExtractedAt = new Date().toISOString();
        this.save();
        return addedCount;
      } finally {
        this.isExtracting = false;
      }
    },
  },
});
