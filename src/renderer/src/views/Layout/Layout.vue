<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUser } from '../../stores/user'
import { useConnectors } from '../../stores/connect'
import { useChat } from '../../stores/chat'
import Navbar from './Navbar.vue'

const router = useRouter()
const connectorsStore = useConnectors()
const chatStore = useChat()
const userStore = useUser()

onMounted(() => {
  connectorsStore.loadAllConnectors()
  router.push('/layout/chatIndex')

  // 监听 websocket 实时发送的新聊天记录
  window.api.updateText(newMsg => {
    console.log('!!!', newMsg)
    // 添加头像
    if (newMsg.sender_id === userStore.userInfo.wx_id) {
      newMsg.avatar_url = userStore.userInfo.avatar_url
    } else {
      newMsg.avatar_url = connectorsStore.connectorsList.find(i => i.wx_id === newMsg.sender_id).avatar_url
    }

    const receiverChatData = chatStore.chatContent.get(newMsg.sender_id)
    if (receiverChatData) {
      receiverChatData.push(newMsg)
    } else {
      const senderChatData = chatStore.chatContent.get(newMsg.receiver_id)
      senderChatData.push(newMsg)
    }
  })
})
</script>

<template>
  <div class="layout">
    <div class="navbar drag">
      <Navbar />
    </div>
    <div class="main-content">
      <router-view></router-view>
    </div>
  </div>
</template>

<style scoped lang="scss">
.layout {
  display: flex;
  justify-content: left;

  .main-content {
    display: flex;
    justify-content: left;
  }
}
</style>

