import { ref, watchEffect } from 'vue'

const STORAGE_KEY = 'mrp_theme'

const isDark = ref(
  (localStorage.getItem(STORAGE_KEY) ??
    (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) ===
    'dark',
)

watchEffect(() => {
  document.documentElement.setAttribute(
    'data-theme',
    isDark.value ? 'dark' : 'light',
  )
})

function toggleTheme() {
  isDark.value = !isDark.value
  localStorage.setItem(STORAGE_KEY, isDark.value ? 'dark' : 'light')
}

export function useTheme() {
  return { isDark, toggleTheme }
}
