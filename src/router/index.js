import { createRouter, createWebHistory } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

// Eager load halaman utama supaya navigasi cepat (title + URL sinkron)
import HomeView from '@/views/HomeView.vue'
import BeliView from '@/views/BeliView.vue'
import JualView from '@/views/JualView.vue'
import RekberView from '@/views/RekberView.vue'
import TestimoniView from '@/views/TestimoniView.vue'
import AboutView from '@/views/AboutView.vue'
import StokDetailView from '@/views/StokDetailView.vue'
import NotFoundView from '@/views/NotFoundView.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: HomeView,
    meta: { title: 'YARIZ.ID — Jual Beli Akun Mobile Legends' },
  },
  {
    path: '/beli',
    name: 'beli',
    component: BeliView,
    meta: { title: 'Katalog Akun — YARIZ.ID' },
  },
  {
    path: '/beli/:kode',
    name: 'stok-detail',
    component: StokDetailView,
    meta: { title: 'Detail Akun — YARIZ.ID' },
  },
  {
    path: '/jual',
    name: 'jual',
    component: JualView,
    meta: { title: 'Jual Akun Kamu — YARIZ.ID' },
  },
  {
    path: '/rekber',
    name: 'rekber',
    component: RekberView,
    meta: { title: 'Rekber Aman — YARIZ.ID' },
  },
  {
    path: '/testimoni',
    name: 'testimoni',
    component: TestimoniView,
    meta: { title: 'Testimoni — YARIZ.ID' },
  },
  {
    path: '/about',
    name: 'about',
    component: AboutView,
    meta: { title: 'Tentang Kami — YARIZ.ID' },
  },
  {
    path: '/admin',
    name: 'admin-login',
    component: () => import('@/views/admin/AdminLoginView.vue'),
    meta: { title: 'Admin Login — YARIZ.ID' },
  },
  {
    path: '/admin/dashboard',
    name: 'admin-dashboard',
    component: () => import('@/views/admin/AdminDashboardView.vue'),
    meta: { title: 'Admin Dashboard — YARIZ.ID', requiresAuth: true },
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFoundView,
    meta: { title: 'Halaman Tidak Ditemukan — YARIZ.ID' },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition
    if (to.hash) return { el: to.hash, behavior: 'smooth' }
    return { top: 0 }
  },
})

router.beforeEach(async (to) => {
  if (to.meta?.title) document.title = to.meta.title

  if (to.meta.requiresAuth) {
    const { verify, isLoggedIn } = useAuth()
    await verify()
    if (!isLoggedIn.value) {
      return { name: 'admin-login', query: { redirect: to.fullPath } }
    }
  }
  return true
})

router.afterEach((to) => {
  if (to.meta?.title) document.title = to.meta.title
})

export default router
