import { createRouter, createWebHistory } from 'vue-router';
import { useAdminStore } from '@/stores/adminStore';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue') },
    { path: '/signup', name: 'signup', component: () => import('../views/SignupView.vue') },
    { path: '/login', name: 'login', component: () => import('../views/LoginView.vue') },
    {
      path: '/games',
      name: 'games',
      component: () => import('../views/GamesView.vue'),
      meta: { requiresAuth: true },
    },
    {
      path: '/game/:gameId(\\d+)',
      name: 'game',
      component: () => import('../views/GameView.vue'),
      props: (route) => ({ gameId: Number(route.params.gameId) }),
      meta: { requiresAuth: true },
    },
    {
      path: '/confirm-email/:token?',
      name: 'confirm-email',
      component: () => import('../views/ConfirmEmailView.vue'),
      props: true,
    },
    {
      path: '/reset-password/:token?',
      name: 'reset-password',
      component: () => import('../views/ResetPasswordView.vue'),
      props: true,
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});

router.beforeEach((to) => {
  if (!to.meta.requiresAuth) {
    return true;
  }

  const user = useAdminStore().getUser();
  if (user?.isLoggedIn) {
    return true;
  }

  return { name: 'login', query: { redirect: to.fullPath } };
});

export default router;
