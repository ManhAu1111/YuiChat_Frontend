<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '../../stores/auth';
import AuthFormHeader from './AuthFormHeader.vue';
import AuthPasswordInput from './AuthPasswordInput.vue';
import AuthOtpStep from './AuthOtpStep.vue';
import AuthSubmitButton from './AuthSubmitButton.vue';

const emit = defineEmits(['switch-mode']);

const authStore = useAuthStore();

const email = ref('');
const otp = ref('');
const password = ref('');
const password_confirmation = ref('');

const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
const forgotPasswordStep = ref(1); // 1: Email, 2: OTP, 3: Password

const stepSubtitle = computed(() =>
  forgotPasswordStep.value === 1
    ? 'Bước 1: Nhập email'
    : forgotPasswordStep.value === 2
      ? 'Bước 2: Xác thực OTP'
      : 'Bước 3: Mật khẩu mới'
);

const submitLabel = computed(() =>
  forgotPasswordStep.value === 1
    ? 'Tiếp tục'
    : forgotPasswordStep.value === 2
      ? 'Xác nhận OTP'
      : 'Đổi mật khẩu'
);

const handleSendForgotOtp = async () => {
  if (!email.value) {
    errorMessage.value = 'Vui lòng nhập email.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.sendForgotPasswordOtp(email.value);
    forgotPasswordStep.value = 2;
  } catch (error) {
    const data = error.response?.data;
    if (data?.errors && data.errors.email) {
      errorMessage.value = 'Email này không tồn tại trong hệ thống.';
    } else {
      errorMessage.value = data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Có lỗi xảy ra khi gửi OTP.';
    }
  } finally {
    isLoading.value = false;
  }
};

const handleVerifyForgotOtp = async () => {
  if (!otp.value || otp.value.length !== 6) {
    errorMessage.value = 'Vui lòng nhập mã OTP 6 số.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.verifyForgotPasswordOtp(email.value, otp.value);
    forgotPasswordStep.value = 3;
  } catch (error) {
    const data = error.response?.data;
    errorMessage.value = data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Mã OTP không đúng.';
  } finally {
    isLoading.value = false;
  }
};

const handleResetPassword = async () => {
  if (!password.value || password.value !== password_confirmation.value) {
    errorMessage.value = 'Mật khẩu không khớp.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.resetPassword({
      email: email.value,
      password: password.value,
      password_confirmation: password_confirmation.value,
    });
    emit('switch-mode', 'login');
  } catch (error) {
    const data = error.response?.data;
    errorMessage.value = data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Có lỗi xảy ra khi đổi mật khẩu.';
  } finally {
    isLoading.value = false;
  }
};

const handleFormSubmit = () => {
  if (forgotPasswordStep.value === 1) handleSendForgotOtp();
  else if (forgotPasswordStep.value === 2) handleVerifyForgotOtp();
  else handleResetPassword();
};
</script>

<template>
  <div class="w-full">
    <AuthFormHeader title="Khôi phục mật khẩu" :subtitle="stepSubtitle" />

    <form @submit.prevent="handleFormSubmit" class="space-y-4">
      <transition name="fade">
        <div v-if="errorMessage" class="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <p class="text-[13px] text-red-400 font-medium">{{ errorMessage }}</p>
        </div>
      </transition>

      <transition name="fade" mode="out-in">
        <!-- Step 1: Email -->
        <div v-if="forgotPasswordStep === 1" class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-[13px] font-medium text-white/70">Email đã đăng ký</label>
            <input v-model="email" type="email" autocomplete="email" required placeholder="ten@example.com" class="apple-input w-full" />
          </div>
        </div>

        <!-- Step 2: OTP -->
        <AuthOtpStep
          v-else-if="forgotPasswordStep === 2"
          v-model="otp"
          :email="email"
          @resend="handleSendForgotOtp"
        />

        <!-- Step 3: Password -->
        <div v-else-if="forgotPasswordStep === 3" class="space-y-4">
          <AuthPasswordInput
            v-model="password"
            v-model:visible="showPassword"
            label="Mật khẩu mới"
          />
          <AuthPasswordInput
            v-model="password_confirmation"
            :visible="showPassword"
            :showToggle="false"
            label="Xác nhận mật khẩu mới"
          />
        </div>
      </transition>

      <AuthSubmitButton :loading="isLoading" :label="submitLabel" />

      <div class="text-center pt-3">
        <button
          type="button"
          @click="emit('switch-mode', 'login')"
          class="text-[14px] font-medium text-blue-400 hover:opacity-80 transition-opacity"
        >
          Quay lại đăng nhập
        </button>
      </div>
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
