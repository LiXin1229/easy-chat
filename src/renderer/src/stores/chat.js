import { defineStore } from 'pinia'
import { useUser } from '../stores/user'
import { useConnectors } from './connect'
import { getChatList, getContent } from '../api/chat'

export const useChat = defineStore('chat', {
  state: () => {
    return {
      sender_id: '', // 发送者 wx_id
      chatList: [], // 会话列表
      chatContent: new Map() // 和所有联系人的聊天数据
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
