import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    meta: { title: 'MRP Workbench' },
    component: () => import('@/pages/Home.vue'),
  },
  {
    path: '/forecast',
    name: 'Forecast',
    meta: { title: 'Forecast' },
    component: () => import('@/pages/Forecast.vue'),
  },
]

let router = createRouter({
  history: createWebHistory('/erpnext_mrp'),
  routes,
})

// The Frappe page redirects guests itself; this covers the Vite dev server.
router.beforeEach((to) => {
  if (!document.cookie.includes('user_id=Guest')) return true
  const target = encodeURIComponent(router.resolve(to).href)
  window.location.href = `/login?redirect-to=${target}`
  return false
})

export default router
