const { session } = require('electron')

let customSession = null

let token = ''

export const setToken = (data) => {
  token = data
}

export const initSession = () => {
  customSession = session.fromPartition('persist:custom-session')
  customSession.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['Authorization'] = `Bearer ${token}`
    callback({ requestHeaders: details.requestHeaders })
  })
  return customSession
}
