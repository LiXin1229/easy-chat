import axios from 'axios'
import { ElLoading, ElMessage } from 'element-plus'
import { useUser } from '../stores/user'
import { storeToRefs } from 'pinia'

const customConfig = {
  showLoading: false,
  showMessage: false,
  loading: null
}

// 创建axios实例
const instance = axios.create({
  timeout: 50000,
  // baseURL: import.meta.env.PROD ? 'http://127.0.0.1:5050/api' : 'http://127.0.0.1:4523/m1/6160440-5852491-default/api',
  baseURL: import.meta.env.PROD ? 'http://127.0.0.1:9091/api' : '/api',
  headers: {
    'X-Requested-With': 'XMLHttpRequest'
  }
})

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    const userStore = useUser()
    const { getToken } = storeToRefs(userStore)

    // 添加 token
    const token = getToken.value
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    if (customConfig.showLoading) {
      // loading 动画
      const loading = ElLoading.service({
        lock: true,
        text: '加载中......',
        background: 'rgba(0, 0, 0, 0.7)'
      })
      customConfig.loading = loading
    }
    return config
  },
  (error) => {
    if (customConfig.loading) {
      customConfig.loading.close() // 如果有 loading, 则关闭
    }
    // 弹框提示错误
    ElMessage({
      message: '请求发送失败',
      type: 'error'
    })
    return Promise.reject(error) // 返回一个 Promise对象
  }
)

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    if (customConfig.loading) {
      customConfig.loading.close() // 如果有 loading, 则关闭
    }
    if (response.data instanceof Blob) {
      // console.log('response: ', response)
      return response
    }
    if (response.data.message !== 'success') {
      ElMessage({
        message: response.data.data.message,
        type: 'error'
      })
    }
    if (customConfig.showMessage) {
      ElMessage({
        message: response.data.data.message,
        type: 'success'
      })
    }
    return response.data
  },
  (error) => {
    if (customConfig.loading) {
      customConfig.loading.close()
    }
    // 错误处理
    if (error.response) {
      // 服务器返回了状态码，但状态码不在 2xx 范围内
      ElMessage({
        message: `服务器错误: ${error.response.status}`,
        type: 'error'
      })
    } else if (error.request) {
      // 浏览器发出了请求，但没有收到响应
      ElMessage({
        message: '网络异常，请求未收到响应',
        type: 'error'
      })
    } else {
      // 其他错误
      ElMessage({
        message: '请求发生错误',
        type: 'error'
      })
    }
    return Promise.reject(error)
  }
)

// 请求函数
const request = ({ url, params = {}, showLoading = false, showMessage = false, method = 'post', data = {}, responseType = 'json' }) => {
  customConfig.showLoading = showLoading
  customConfig.showMessage = showMessage

  const config = {
    url,
    method,
    params,
    data,
    responseType
  }

  return instance(config).catch((error) => {
    ElMessage({
      message: error.message,
      type: 'error'
    })
    return null
  })
}

export default request
