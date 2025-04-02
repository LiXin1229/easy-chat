import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/base.scss'
import './assets/icon/iconfont.css'

if (process.env.NODE_ENV === 'development') {
  import('./utils/mock').then(({ default: mock }) => {
    // mock 已自动执行
  })
}

const app = createApp(App)
app.use(ElementPlus)
app.use(router)

app.mount('#app')
