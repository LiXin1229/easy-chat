import { defineStore } from 'pinia'
import { useUser } from '../stores/user'
import { getChatList } from '../api/chat'

export const useChat = defineStore('chat', {
  state: () => {
    return {
      chatList: []
    }
  },
  actions: {
    async setChatList (state) {
      const userStore = useUser()
      const wx_id = userStore.userInfo.wx_id
      const { data: { chatList } } = await getChatList(wx_id)
      this.chatList = chatList
      console.log(this.chatList)
    }
  }
})
