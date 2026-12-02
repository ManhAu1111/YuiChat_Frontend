<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  email: { type: String, default: '' },
});

const emit = defineEmits(['update:modelValue', 'resend']);
</script>

<template>
  <div class="space-y-5">
    <div class="space-y-1.5">
      <label class="block text-[13px] font-medium text-white/70">Nhập mã OTP</label>
      <p class="text-xs text-white/40 mb-3">
        Mã xác thực 6 số đã được gửi đến email <strong>{{ email }}</strong>
      </p>
      <input
        :value="modelValue"
        @input="emit('update:modelValue', $event.target.value)"
        type="text"
        maxlength="6"
        required
        placeholder="------"
        class="apple-input w-full text-center tracking-[1em] font-mono text-xl py-3"
      />
    </div>
    <div class="text-right">
      <button
        type="button"
        @click="emit('resend')"
        class="text-[13px] text-blue-400 hover:opacity-80 transition-opacity"
      >
        Gửi lại mã OTP
      </button>
    </div>
  </div>
</template>
