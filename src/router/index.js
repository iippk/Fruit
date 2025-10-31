import { createRouter, createWebHistory } from 'vue-router';
import NavOnePage from '@/components/NavOnePage.vue'; // 组件需要根据实际路径导入
import NavTwoPage from '@/components/NavTwoPage.vue';
import NavThreePage from '@/components/NavThreePage.vue';
import NavFourPage from '@/components/NavFourPage.vue';

const routes = [
  { path: '/', component: NavOnePage},
  { path: '/select', component: NavOnePage },
  { path: '/history', component: NavTwoPage },
  { path: '/create', component: NavThreePage },
  { path: '/manual', component: NavFourPage },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;