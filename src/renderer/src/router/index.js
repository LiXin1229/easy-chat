import { createRouter, createWebHashHistory } from 'vue-router'
import Login from '../views/Login.vue'
import Layout from '../views/Layout/Layout.vue'
import Blank from '../views/Layout/Blank.vue'

import Media from '../views/subwindows/Media.vue'
import Setting from '../views/subwindows/Setting.vue'
import SettingAccount from '../views/subwindows/SettingAccount.vue'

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
      component: Setting,
      children: [
        {
          path: 'setting-account',
          name: 'setting-account',
          component: SettingAccount
        }
      ]
    },
    {
      path: '/layout',
      component: Layout,
      children: [
        {
          path: 'chatIndex',
          name: 'chatIndex',
          component: ChatIndex,
          children: [
            {
              path: 'chat',
              name: 'chat',
              component: Chat
            },
            {
              path: 'blank',
              name: 'chatBlank',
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
              path: 'connectorDetail/:wx_id/:remark/:isfromNewfriend/:relation_status',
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
