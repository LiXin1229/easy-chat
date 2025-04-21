import { defineStore } from 'pinia'
import { useUser } from '../stores/user'
import { useConnectors } from './connect'
import { getChatList, getContent, getMinimg } from '../api/chat'

export const useChat = defineStore('chat', {
  state: () => {
    return {
      sender_id: '', // 发送者 wx_id
      chatList: [], // 会话列表
      chatContent: [], // 和所有联系人的聊天数据
      length: 0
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
        return {
          ...ele,
          remark: receiver?.remark || receiver?.nickname
        }
      })
      // console.log(this.chatList)
      this.setChatContent()
    },
    async setChatContent () {
      const userStore = useUser()
      const connectorStore = useConnectors()

      for (let ele of this.chatList) {
        const { data: { contents } } = await getContent(ele.sender_id, ele.receiver_id)
        this.length = contents.length

        for (let msg of contents) {
          // 每条消息添加头像
          if (msg.sender_id === this.sender_id) {
            msg.avatar_url = userStore.userInfo.avatar_url
          } else {
            msg.avatar_url = connectorStore.connectorsList.find(p => p.wx_id === msg.sender_id).avatar_url
          }

          // 加载缩略图
          if (msg.message_type === 2 || msg.message_type === 4) {
            const { data } = await getMinimg(msg.message_id)
            msg.img_url = URL.createObjectURL(data)
            this.addFile++
          }
        }

        this.chatContent.push({
          receiver_id: ele.receiver_id,
          contents: contents
        })
      }
    },
    // 添加新消息
    async addMessage (receiver_id, text, other_id) {
      if (text.message_type === 2 || text.message_type === 4) {
        console.log('File++')

        const { data } = await getMinimg(text.message_id)
        text.img_url = URL.createObjectURL(data)
      }

      const _content = this.chatContent.find(content => content.receiver_id === receiver_id)
      // console.log('_content', _content)
      if (_content) {
        _content.contents.push(text)
      } else {
        this.chatContent.find(content => content.receiver_id === other_id).contents.push(text)
      }
      console.log('???', this.chatContent)
      setTimeout(() => {
        this.length++
      }, 100)
    }
  },
  getters: {
    loadContent: function() {
      return (receiver_id) => {
        // console.log('聊天记录', this.chatContent.find(content => content.receiver_id === receiver_id).contents)
        return this.chatContent.find(content => content.receiver_id === receiver_id).contents
      }
    }
  }
})
