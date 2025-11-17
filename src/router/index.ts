import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import TabsPage from '../views/TabsPage.vue'

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/login'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Tab3Page.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/tabs/',
    component: TabsPage,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/tabs/tab1'
      },
      {
        path: 'tab1',
        component: () => import('@/views/Tab1Page.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'tab2',
        component: () => import('@/views/Tab2Page.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'tab3',
        redirect: '/login'
      },
      {
        path: 'create',
        component: () => import('@/views/CreatePostPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'edit/:id',
        component: () => import('@/views/EditPostPage.vue'),
        meta: { requiresAuth: true }
      },
      {
        path: 'delete/:id',
        component: () => import('@/views/DeletePostPage.vue'),
        meta: { requiresAuth: true }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

// Authentication Guard
router.beforeEach((to, from, next) => {
  const isAuthenticated = localStorage.getItem('user') !== null;
  
  // Jika route memerlukan autentikasi
  if (to.meta.requiresAuth && !isAuthenticated) {
    // Redirect ke login jika belum login
    next('/login');
  } 
  // Jika sudah login dan mencoba akses login page
  else if (to.path === '/login' && isAuthenticated) {
    // Redirect ke tab1 jika sudah login
    next('/tabs/tab1');
  } 
  // Lainnya, lanjutkan
  else {
    next();
  }
});

export default router