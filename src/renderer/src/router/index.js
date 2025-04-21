import { createRouter, createWebHashHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout/Layout.vue'
import Blank from '../views/Layout/Blank.vue'

import Media from '../views/Media.vue'
import Setting from '../views/Setting.vue'

import ChatIndex from '../views/Chat/Index.vue'
import Chat from '../views/Chat/Chat.vue'

import ConnectIndex from '../views/Connect/Index.vue'
import ConnectorDetail from '../views/Connect/ConnectorDetail.vue'
import NewFriends from '../views/Connect/NewFriends.vue'
import OfficialAccount from '../views/Connect/OfficialAccount.vue'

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
      path: '/media',
      component: Media
    },
    {
      path: '/setting',
      component: Setting
    },
    {
      path: '/layout',
      component: Layout,
      children: [
        {
          path: 'chatIndex',
          component: ChatIndex,
          children: [
            {
              path: 'chat',
              name: 'chat',
              component: Chat
            },
            {
              path: 'blank',
              component: Blank
            }
          ]
        },
        {
          path: 'connectIndex',
          name: 'connectIndex',
          component: ConnectIndex,
          children: [
            {
              path: 'connectorDetail/:wx_id/:remark/:isfromNewfriend',
              name: 'connectorDetail',
              component: ConnectorDetail
            },
            {
              path: 'blank',
              component: Blank
            },
            {
              path: 'newfriends',
              name: 'newfriends',
              component: NewFriends
            },
            {
              path: 'officialAccount',
              component: OfficialAccount
            }
          ]
        }
      ]
    }
  ]
})

export default router
