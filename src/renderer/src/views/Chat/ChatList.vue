<script setup>
import Search from '../Layout/Search.vue'
import { useChat } from '../../stores/chat'
import { onMounted, computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const chatStore = useChat()

// 聊天列表
const chatList = computed(() => chatStore.chatList)

const selectChat = ref(null)

const loadChatList = () => {
  chatStore.setChatList()
}

const gotoChat = (chat) => {
  selectChat.value = chat.conversation_id
  router.push({
    name: 'chat',
    query: {
      receiver_id: chat.receiver_id
    }
  })
  chatStore.receiver_id = chat.receiver_id
}

onMounted(() => {
  loadChatList()
})
</script>

<template>
  <div class="chat-list">
    <Search />
    <el-scrollbar height="calc(100vh - 60px)">
      <div :class="['demo-item', selectChat === chat.conversation_id && 'selected']"
        v-for="chat in chatList"
        :key="chat.conversation_id"
        @click="gotoChat(chat)"
      >
        <div class="profile">
          <img :src="chat.avatar_url" alt="">
        </div>
        <div class="baseInfo">
          <div class="nickname">
            {{ chat.remark }}
          </div>
          <div class="lastmsg">
            {{ chat.last_message_content || '你好' }}
          </div>
        </div>
        <div class="last-time">
          {{ chat.last_message_time || '17:53' }}
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<style scoped lang="scss">
.chat-list {
  height: 100vh;
  width: 220px;
  background-color: rgb(231, 230, 230);

  .demo-item {
    display: flex;
    justify-content: left;
    position: relative;
    height: 60px;
    padding: 10px;
    cursor: default;

    &:hover:not(.selected) {
      background-color: rgb(220, 218, 217);
    }

    .profile {
      width: 40px;
      height: 40px;

      img {
        width: 100%;
      }
    }

    .baseInfo {
      margin-left: 10px;

      .nickname {
        color: #333;
      }

      .lastmsg {
        height: 18px;
        line-height: 18px;
        font-size: 13px;
        color: var(--text1);
      }
    }

    .last-time {
      position: absolute;
      right: 15px;
      font-size: 12px;
      color: var(--text1);
    }
  }

  .demo-item.selected {
    background-color: rgb(200, 198, 197);
  }
}
</style>
