import { defineStore } from 'pinia'

export const useUser = defineStore('user', {
  state: () => {
    return {
      userInfo: {
        token: ''
      }
    }
  },
  actions: {
    setUserInfo (data) {
      // console.log('data', data)
      this.userInfo = data
    }
  },
  getters: {
    getToken: (state) => state.userInfo.token
  }
})
