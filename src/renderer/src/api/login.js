import request from '../utils/request'

export const loginAPI = (params) => {
  return request({
    // url: 'http://127.0.0.1:9091/api/login/login',
    url: '/api/login/login',
    params,
    showLoading: true
  })
}

export const registerAPI = (params) => {
  return request({
    url: '/login/register',
    params: params,
    showLoading: true
  })
}
