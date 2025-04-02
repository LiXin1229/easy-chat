import request from '../utils/request'

export const loginAPI = (params) => {
  return request({
    url: '/login/login',
    params: JSON.stringify(params),
    showLoading: true
  })
}

export const registerAPI = (params) => {
  return request({
    url: '/login/register',
    params: JSON.stringify(params),
    showLoading: true
  })
}
