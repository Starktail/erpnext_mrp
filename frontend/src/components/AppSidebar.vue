<script setup>
import { ref } from 'vue'
import { Sidebar, call } from 'frappe-ui'
import LayoutList from '~icons/lucide/layout-list'
import BarChart2 from '~icons/lucide/bar-chart-2'
import Settings from '~icons/lucide/settings'
import BookOpen from '~icons/lucide/book-open'
import { useTheme } from '@/composables/useTheme'

const { toggleTheme } = useTheme()
const isCollapsed = ref(false)

const header = {
  title: 'ERPNext MRP',
  subtitle: window.sysdefaults?.company,
  logo: '/assets/erpnext_mrp/mrp-logo.png',
  menuItems: [
    { label: 'Toggle Theme', icon: 'moon', onClick: toggleTheme },
    { label: 'Open Desk', icon: 'grid', onClick: () => open('/app', '_blank') },
    { label: 'Logout', icon: 'log-out', onClick: logout },
  ],
}

const sections = [
  {
    label: 'Planning',
    items: [
      { label: 'MRP Workbench', icon: LayoutList, to: '/' },
      { label: 'Forecast', icon: BarChart2, to: '/forecast' },
    ],
  },
  {
    label: 'Configure',
    items: [
      {
        label: 'MRP Settings',
        icon: Settings,
        onClick: () => open('/app/mrp-settings', '_blank'),
      },
      {
        label: 'Documentation',
        icon: BookOpen,
        onClick: () => open('/erpnext_mrp_introduction', '_blank'),
      },
    ],
  },
]

async function logout() {
  await call('logout')
  window.location.href = '/login'
}
</script>

<template>
  <Sidebar
    :header="header"
    :sections="sections"
    v-model:collapsed="isCollapsed"
  />
</template>
