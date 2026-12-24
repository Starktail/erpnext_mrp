<template>
  <n-config-provider
    :theme="isDark ? darkTheme : null"
    :theme-overrides="themeOverrides"
  >
    <div class="flex h-screen bg-surface-white text-ink-gray-9">
      <AppSidebar />
      <div class="flex min-w-0 flex-1 flex-col">
        <header
          class="flex h-12 shrink-0 items-center gap-2 border-b border-outline-gray-1 px-4"
        >
          <h1 class="text-lg font-medium text-ink-gray-9">
            {{ route.meta.title }}
          </h1>
          <div id="header-badge" class="flex items-center gap-2" />
          <div id="header-actions" class="ml-auto flex items-center gap-2" />
        </header>
        <main class="min-h-0 flex-1 overflow-hidden">
          <router-view />
        </main>
      </div>
    </div>
  </n-config-provider>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { NConfigProvider, darkTheme } from 'naive-ui'
import AppSidebar from '@/components/AppSidebar.vue'
import { useTheme } from '@/composables/useTheme'

const route = useRoute()
const { isDark } = useTheme()

// Naive UI derives shades from these, so they must be literal colours.
const themeOverrides = computed(() => {
  const ink = isDark.value ? '#f8f8f8' : '#171717'
  const inkHover = isDark.value ? '#c7c7c7' : '#383838'
  return {
    common: {
      fontFamily: 'Inter, sans-serif',
      borderRadius: '8px',
      primaryColor: ink,
      primaryColorHover: inkHover,
      primaryColorPressed: ink,
      primaryColorSuppl: ink,
    },
  }
})
</script>
