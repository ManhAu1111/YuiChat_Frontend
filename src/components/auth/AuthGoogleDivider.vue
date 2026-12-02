<script setup>
defineProps({
  callback: { type: Function, required: true },
});
</script>

<template>
  <div class="mt-4">
    <div class="flex items-center gap-4 py-3">
      <div class="flex-1 h-px bg-white/10"></div>
      <span class="text-[11px] font-semibold tracking-wider text-white/30 uppercase">Hoặc</span>
      <div class="flex-1 h-px bg-white/10"></div>
    </div>
    <div class="flex justify-center mt-2">
      <GoogleLogin :callback="callback" />
    </div>
  </div>
</template>
