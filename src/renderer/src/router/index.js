import { createRouter, createWebHashHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout/Layout.vue'
import Chat from '../views/Chat/Index.vue'
import Connect from '../views/Connect/Index.vue'

const router = createRouter({
  mode: 'hash',
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      component: Login
    },
    {
      path: '/layout',
      component: Layout,
      children: [
        {
          path: 'chat',
          component: Chat
        },
        {
          path: 'connect',
          component: Connect
        }
      ]
    }
  ]
})

export default router
