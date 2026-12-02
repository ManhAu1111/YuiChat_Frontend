<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import AuthFormHeader from './AuthFormHeader.vue';
import AuthPasswordInput from './AuthPasswordInput.vue';
import AuthSubmitButton from './AuthSubmitButton.vue';
import AuthGoogleDivider from './AuthGoogleDivider.vue';

const emit = defineEmits(['switch-mode']);

const authStore = useAuthStore();
const router = useRouter();

const email = ref('');
const password = ref('');
const isLoading = ref(false);
const errorMessage = ref('');

const handleLogin = async () => {
  if (!email.value || !password.value) {
    errorMessage.value = 'Vui lòng nhập đầy đủ thông tin.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.login({ email: email.value, password: password.value });
    router.push({ name: 'chat' });
  } catch (error) {
    const data = error.response?.data;
    errorMessage.value = data?.errors
      ? Object.values(data.errors)[0][0]
      : data?.message || 'Sai tài khoản hoặc mật khẩu.';
  } finally {
    isLoading.value = false;
  }
};

const handleLoginSuccess = async (response) => {
  try {
    await authStore.loginWithGoogle(response.credential);
    router.push({ name: 'chat' });
  } catch (error) {
    console.error('Lỗi Google Login:', error);
    errorMessage.value = 'Đăng nhập Google thất bại. Vui lòng thử lại.';
  }
};
</script>

<template>
  <div class="w-full">
    <AuthFormHeader
      title="Chào mừng trở lại"
      subtitle="Đăng nhập vào tài khoản YuiChat của bạn"
      :accentLogo="true"
    />

    <form id="login-form" @submit.prevent="handleLogin" class="space-y-4">
      <transition name="fade">
        <div v-if="errorMessage" class="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <p class="text-[13px] text-red-400 font-medium">{{ errorMessage }}</p>
        </div>
      </transition>

      <div class="space-y-1.5">
        <label for="email-input" class="block text-[13px] font-medium text-white/70">Email</label>
        <input
          id="email-input"
          v-model="email"
          type="email"
          autocomplete="email"
          required
          placeholder="ten@example.com"
          class="apple-input w-full"
        />
      </div>

      <AuthPasswordInput
        id="password-input"
        v-model="password"
        label="Mật khẩu"
        autocomplete="current-password"
      >
        <template #label-action>
          <a
            href="#"
            @click.prevent="emit('switch-mode', 'forgot-password')"
            class="text-[13px] font-medium hover:opacity-80 transition-opacity"
            style="color: var(--accent-color);"
          >
            Quên mật khẩu?
          </a>
        </template>
      </AuthPasswordInput>

      <AuthSubmitButton id="login-submit-btn" :loading="isLoading" label="Đăng nhập" />

      <div class="text-center pt-3">
        <button
          type="button"
          @click="emit('switch-mode', 'register')"
          class="text-[14px] font-medium hover:opacity-80 transition-opacity"
          style="color: var(--accent-color);"
        >
          Chưa có tài khoản? Đăng ký ngay
        </button>
      </div>

      <AuthGoogleDivider :callback="handleLoginSuccess" />
    </form>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-5px);
}
</style>
