<script setup>
defineProps({
  reactions: {
    type: Array,
    default: () => [],
  },
  isMine: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['react']);
</script>

<template>
  <div
    v-if="reactions.length > 0"
    class="flex flex-wrap items-center gap-1 -mt-2 z-10 px-1"
    :class="isMine ? 'justify-end' : 'justify-start'"
  >
    <button
      v-for="item in reactions"
      :key="item.emoji"
      type="button"
      @click.stop="emit('react', item.emoji)"
      class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs shadow-sm border transition-transform hover:scale-110 active:scale-95"
      :style="
        item.reactedByMe
          ? 'background: var(--accent-light); border-color: var(--accent-color); color: var(--accent-color);'
          : 'background: var(--bg-primary); border-color: var(--border-color); color: var(--text-primary);'
      "
      :title="item.users.join(', ')"
    >
      <span class="text-[13px] leading-none">{{ item.emoji }}</span>
      <span v-if="item.count > 1" class="text-[10px] font-semibold leading-none">{{ item.count }}</span>
    </button>
  </div>
</template>
