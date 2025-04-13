import { defineStore } from 'pinia'
import { useUser } from '../stores/user'
import { useConnectors } from './connect'
import { getChatList, getContent } from '../api/chat'

export const useChat = defineStore('chat', {
  state: () => {
    return {
      sender_id: '',
      chatList: [],
      chatContent: new Map()
    }
  },
  actions: {
    async setChatList () {
      const userStore = useUser()
      const connectorStore = useConnectors()
      const wx_id = userStore.userInfo.wx_id
      this.sender_id = wx_id

      const { data: { chatList } } = await getChatList(wx_id)

      // 添加 remark
      this.chatList = chatList.map(ele => {
        const receiver = connectorStore.connectorsList.find(i => i.wx_id === ele.receiver_id)
        ele.remark = receiver.remark || receiver.nickname
        return ele
      })
      console.log(this.chatList)
      this.setChatContent()

      // 监听 websocket 实时发送的新聊天记录
      window.api.updateText(newMsg => {
        // console.log('!!!', newMsg)
        // 添加头像
        if (newMsg.sender_id === this.sender_id) {
          newMsg.avatar_url = userStore.userInfo.avatar_url
        } else {
          newMsg.avatar_url = connectorStore.connectorsList.find(i => i.wx_id === newMsg.sender_id).avatar_url
        }

        const receiverChatData = this.chatContent.get(newMsg.sender_id)
        if (receiverChatData) {
          receiverChatData.push(newMsg)
        } else {
          const senderChatData = this.chatContent.get(newMsg.receiver_id)
          senderChatData.push(newMsg)
        }
      })
    },
    setChatContent () {
      this.chatList.forEach(async ele => {
        const { data: { contents } } = await getContent(ele.sender_id, ele.receiver_id)
        // console.log("content", contents)
        this.chatContent.set(ele.receiver_id, contents)
      })
    }
  }
})
