import { createApp } from 'vue'
import App from './App.vue'
import router from '@/router'
import { createPinia } from 'pinia'
import { clickOutside } from './utils/clickOutside'

import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/base.scss'
import './assets/icon/iconfont.css'

import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import './utils/fontawesome'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// if (process.env.NODE_ENV === 'development') {
//   import('./utils/mock').then(({ default: mock }) => {
//     // mock 已自动执行
//   })
// }

const app = createApp(App)
app.use(ElementPlus)
app.component('font-awesome-icon', FontAwesomeIcon)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
app.use(createPinia())
app.use(router)
app.directive('click-outside', clickOutside) // 自定义指令

app.mount('#app')
