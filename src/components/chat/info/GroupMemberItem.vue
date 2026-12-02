<script setup>
import { computed } from 'vue';
import { getFileUrl } from '../../../services/api';

const props = defineProps({
  participant: { type: Object, required: true },
  currentUserId: { type: [Number, String], default: null },
  isAdmin: { type: Boolean, default: false },
  canRemove: { type: Boolean, default: false },
  isRemoving: { type: Boolean, default: false },
});

const emit = defineEmits(['toggle-sub-admin', 'transfer-admin', 'remove']);

const isSelf = computed(
  () => Number(props.participant.user?.id) === Number(props.currentUserId)
);

const avatarUrl = computed(() =>
  props.participant.user?.avatar
    ? getFileUrl(props.participant.user.avatar)
    : `https://ui-avatars.com/api/?name=${props.participant.user?.name}&background=random`
);
</script>

<template>
  <div class="yui-list-item flex items-center justify-between p-2 cursor-default">
    <div class="flex items-center gap-3 min-w-0">
      <img :src="avatarUrl" class="w-9 h-9 rounded-full object-cover flex-shrink-0" style="background: var(--hover-bg);" />
      <div class="min-w-0">
        <p class="text-sm font-medium truncate flex items-center gap-2" style="color: var(--text-primary);">
          {{ isSelf ? 'Bạn' : participant.user.name }}
          <span
            v-if="participant.role === 'admin'"
            class="text-[9px] px-1.5 py-0.5 rounded uppercase font-bold tracking-wider"
            style="background: var(--accent-light); color: var(--accent-color);"
          >
            Trưởng nhóm
          </span>
          <span
            v-else-if="participant.role === 'sub_admin'"
            class="text-[9px] bg-teal-500/15 text-teal-600 dark:text-teal-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider"
          >
            Phó nhóm
          </span>
        </p>
        <p class="text-[11px] truncate" style="color: var(--text-secondary);">
          @{{ participant.user.username }}
        </p>
      </div>
    </div>

    <div class="flex items-center gap-1">
      <template v-if="isAdmin && !isSelf">
        <button
          @click="emit('toggle-sub-admin', participant)"
          class="px-2 py-1 text-[11px] font-medium rounded-lg transition-colors"
          :class="
            participant.role === 'sub_admin'
              ? 'bg-amber-500/10 text-amber-500 hover:bg-amber-500/20'
              : 'bg-teal-500/10 text-teal-600 dark:text-teal-400 hover:bg-teal-500/20'
          "
          :title="participant.role === 'sub_admin' ? 'Hạ về Thành viên' : 'Bổ nhiệm Phó nhóm'"
        >
          {{ participant.role === 'sub_admin' ? 'Bãi nhiệm' : 'Bổ nhiệm' }}
        </button>
        <button
          @click="emit('transfer-admin', participant)"
          class="yui-icon-btn w-7 h-7"
          title="Chuyển quyền Trưởng nhóm"
        >
          👑
        </button>
      </template>

      <button
        v-if="canRemove"
        @click="emit('remove', participant.user.id)"
        class="yui-icon-btn w-7 h-7"
        style="color: var(--danger-color);"
        title="Xoá thành viên"
        :disabled="isRemoving"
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
  </div>
</template>
