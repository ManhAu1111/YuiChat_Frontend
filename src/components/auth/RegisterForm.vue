<script setup>
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../../stores/auth';
import AuthFormHeader from './AuthFormHeader.vue';
import AuthPasswordInput from './AuthPasswordInput.vue';
import AuthOtpStep from './AuthOtpStep.vue';
import AuthSubmitButton from './AuthSubmitButton.vue';
import AuthGoogleDivider from './AuthGoogleDivider.vue';

const emit = defineEmits(['switch-mode']);

const authStore = useAuthStore();
const router = useRouter();

const name = ref('');
const username = ref('');
const email = ref('');
const otp = ref('');
const password = ref('');
const password_confirmation = ref('');

const showPassword = ref(false);
const isLoading = ref(false);
const errorMessage = ref('');
const registerStep = ref(1); // 1: Info, 2: OTP, 3: Password

const stepSubtitle = computed(() =>
  registerStep.value === 1
    ? 'Bước 1: Thông tin cá nhân'
    : registerStep.value === 2
      ? 'Bước 2: Xác thực OTP'
      : 'Bước 3: Mật khẩu'
);

const submitLabel = computed(() =>
  registerStep.value === 1
    ? 'Tiếp tục'
    : registerStep.value === 2
      ? 'Xác nhận OTP'
      : 'Hoàn tất đăng ký'
);

const handleSendOtp = async () => {
  if (!name.value || !username.value || !email.value) {
    errorMessage.value = 'Vui lòng nhập đầy đủ thông tin.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.sendOtp({ name: name.value, username: username.value, email: email.value });
    registerStep.value = 2;
  } catch (error) {
    const data = error.response?.data;
    if (data?.errors) {
      if (data.errors.email) {
        errorMessage.value = 'Email này đã tồn tại trong hệ thống. Vui lòng sử dụng email khác.';
      } else if (data.errors.username) {
        errorMessage.value = 'Tên đăng nhập này đã được sử dụng.';
      } else {
        errorMessage.value = Object.values(data.errors)[0][0];
      }
    } else {
      errorMessage.value = data?.message || 'Có lỗi xảy ra khi gửi OTP.';
    }
  } finally {
    isLoading.value = false;
  }
};

const handleVerifyOtp = async () => {
  if (!otp.value || otp.value.length !== 6) {
    errorMessage.value = 'Vui lòng nhập mã OTP 6 số.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.verifyOtp(email.value, otp.value);
    registerStep.value = 3;
  } catch (error) {
    const data = error.response?.data;
    errorMessage.value = data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Mã OTP không đúng.';
  } finally {
    isLoading.value = false;
  }
};

const handleRegister = async () => {
  if (!password.value || password.value !== password_confirmation.value) {
    errorMessage.value = 'Mật khẩu không khớp.';
    return;
  }
  isLoading.value = true;
  errorMessage.value = '';
  try {
    await authStore.register({
      name: name.value,
      username: username.value,
      email: email.value,
      password: password.value,
      password_confirmation: password_confirmation.value,
    });
    router.push({ name: 'chat' });
  } catch (error) {
    const data = error.response?.data;
    errorMessage.value = data?.errors ? Object.values(data.errors)[0][0] : data?.message || 'Có lỗi xảy ra khi đăng ký.';
  } finally {
    isLoading.value = false;
  }
};

const handleGoogleSuccess = async (response) => {
  try {
    await authStore.loginWithGoogle(response.credential);
    router.push({ name: 'chat' });
  } catch (error) {
    console.error('Lỗi Google Login:', error);
    errorMessage.value = 'Đăng nhập Google thất bại. Vui lòng thử lại.';
  }
};

const handleFormSubmit = () => {
  if (registerStep.value === 1) handleSendOtp();
  else if (registerStep.value === 2) handleVerifyOtp();
  else handleRegister();
};
</script>

<template>
  <div class="w-full">
    <AuthFormHeader title="Đăng ký tài khoản" :subtitle="stepSubtitle" />

    <form @submit.prevent="handleFormSubmit" class="space-y-4">
      <transition name="fade">
        <div v-if="errorMessage" class="px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <p class="text-[13px] text-red-400 font-medium">{{ errorMessage }}</p>
        </div>
      </transition>

      <transition name="fade" mode="out-in">
        <!-- Step 1: Info -->
        <div v-if="registerStep === 1" class="space-y-4">
          <div class="space-y-1.5">
            <label class="block text-[13px] font-medium text-white/70">Tên hiển thị</label>
            <input v-model="name" type="text" autocomplete="name" required placeholder="Nguyễn Văn A" class="apple-input w-full" />
          </div>
          <div class="space-y-1.5">
            <label class="block text-[13px] font-medium text-white/70">Tên đăng nhập</label>
            <input v-model="username" type="text" autocomplete="username" required placeholder="nguyenvana" class="apple-input w-full" />
          </div>
          <div class="space-y-1.5">
            <label class="block text-[13px] font-medium text-white/70">Email</label>
            <input v-model="email" type="email" autocomplete="email" required placeholder="ten@example.com" class="apple-input w-full" />
          </div>
        </div>

        <!-- Step 2: OTP -->
        <AuthOtpStep
          v-else-if="registerStep === 2"
          v-model="otp"
          :email="email"
          @resend="handleSendOtp"
        />

        <!-- Step 3: Password -->
        <div v-else-if="registerStep === 3" class="space-y-4">
          <AuthPasswordInput
            v-model="password"
            v-model:visible="showPassword"
            label="Mật khẩu mới"
          />
          <AuthPasswordInput
            v-model="password_confirmation"
            :visible="showPassword"
            :showToggle="false"
            label="Xác nhận mật khẩu"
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
          Đã có tài khoản? Đăng nhập
        </button>
      </div>

      <transition name="fade">
        <AuthGoogleDivider v-if="registerStep === 1" :callback="handleGoogleSuccess" />
      </transition>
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
