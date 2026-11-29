import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useThemeStore = defineStore('theme', () => {
  // mode: 'light', 'dark', 'system'
  const mode = ref(localStorage.getItem('theme_mode') || 'system');
  
  // colorTheme: 'matcha', 'amethyst', 'sunset', 'blue'
  const colorTheme = ref(localStorage.getItem('color_theme') || 'matcha');

  // Accessibility preferences
  const reduceMotion = ref(localStorage.getItem('reduce_motion') === 'true');
  const highContrast = ref(localStorage.getItem('high_contrast') === 'true');
  
  const systemIsDark = ref(window.matchMedia('(prefers-color-scheme: dark)').matches);

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    systemIsDark.value = e.matches;
    applyTheme();
  });

  const isDark = computed(() => {
    if (mode.value === 'dark') return true;
    if (mode.value === 'light') return false;
    return systemIsDark.value;
  });

  const applyTheme = () => {
    const html = document.documentElement;
    
    if (isDark.value) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
    
    html.setAttribute('data-theme', colorTheme.value);
    html.classList.toggle('reduce-motion', reduceMotion.value);
    html.classList.toggle('high-contrast', highContrast.value);
  };

  const setMode = (newMode) => {
    mode.value = newMode;
    localStorage.setItem('theme_mode', newMode);
    applyTheme();
  };

  const setColorTheme = (newTheme) => {
    colorTheme.value = newTheme;
    localStorage.setItem('color_theme', newTheme);
    applyTheme();
  };

  const toggleReduceMotion = () => {
    reduceMotion.value = !reduceMotion.value;
    localStorage.setItem('reduce_motion', String(reduceMotion.value));
    applyTheme();
  };

  const toggleHighContrast = () => {
    highContrast.value = !highContrast.value;
    localStorage.setItem('high_contrast', String(highContrast.value));
    applyTheme();
  };

  applyTheme();

  return {
    mode,
    colorTheme,
    reduceMotion,
    highContrast,
    isDark,
    setMode,
    setColorTheme,
    toggleReduceMotion,
    toggleHighContrast,
    applyTheme
  };
});
