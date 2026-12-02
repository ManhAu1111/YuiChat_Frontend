<script setup>
import { ref, computed } from 'vue';

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Mật khẩu' },
  id: { type: String, default: undefined },
  autocomplete: { type: String, default: undefined },
  placeholder: { type: String, default: '••••••••' },
  required: { type: Boolean, default: true },
  showToggle: { type: Boolean, default: true },
  visible: { type: Boolean, default: undefined },
});

const emit = defineEmits(['update:modelValue', 'update:visible']);

const internalVisible = ref(false);

const isPasswordVisible = computed({
  get: () => (props.visible !== undefined ? props.visible : internalVisible.value),
  set: (val) => {
    internalVisible.value = val;
    emit('update:visible', val);
  },
});
</script>

<template>
  <div class="space-y-1.5">
    <div class="flex items-center justify-between">
      <label :for="id" class="block text-[13px] font-medium text-white/70">{{ label }}</label>
      <slot name="label-action" />
    </div>
    <div class="relative">
      <input
        :id="id"
        :value="modelValue"
        @input="emit('update:modelValue', $event.target.value)"
        :type="isPasswordVisible ? 'text' : 'password'"
        :autocomplete="autocomplete"
        :required="required"
        :placeholder="placeholder"
        class="apple-input w-full"
        :class="showToggle ? 'pr-12' : ''"
      />
      <button
        v-if="showToggle"
        type="button"
        :aria-label="isPasswordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'"
        @click="isPasswordVisible = !isPasswordVisible"
        class="absolute inset-y-0 right-3 flex items-center px-1 text-white/40 hover:text-white/70 transition-colors"
      >
        <svg v-if="!isPasswordVisible" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
          />
        </svg>
        <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"
          />
        </svg>
      </button>
    </div>
  </div>
</template>
