<script setup>
import TopTools from '../Layout/TopTools.vue'
import Uploader from '../../utils/uploader'
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import Card from '../../components/Card.vue'
import { useUser } from '../../stores/user'
import { useChat } from '../../stores/chat'
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'
import request from '../../utils/request'

const route = useRoute()
const chatStore = useChat()
const userStore = useUser()
const connectorsStore = useConnectors()

const { sender_id } = storeToRefs(chatStore)
const receiver_id = ref('')

// 对方 remark
const remark = ref('')
const loadRemark = () => {
  const receiver = connectorsStore.connectorsList.find(i => i.wx_id === receiver_id.value)
  remark.value = receiver.remark || receiver.nickname
}

// 聊天内容
const contentData = ref([])

watch(() => contentData.value.length, (newLength, oldLength = 0) => {
  if (newLength > oldLength) {
    // console.log('#', newLength, '$', oldLength)
    nextTick(() => {
      scrollToBottom()
    })
  }
})

const loadContent = async () => {
  const res =  chatStore.chatContent.get(receiver_id.value)

  for (let ele of res) {
    // console.log(ele)
    // 给每条消息添加头像
    if (ele.sender_id === sender_id.value) {
      ele.avatar_url = userStore.userInfo.avatar_url
    } else {
      ele.avatar_url = connectorsStore.connectorsList.find(i => i.wx_id === ele.sender_id).avatar_url
    }

    // 获取缩略图
    if (ele.message_type === 2 || ele.message_type === 4) {
      const { data } = await request({
        url: '/file/download/file',
        method: 'GET',
        params: {
          message_id: ele.message_id
        },
        responseType: 'blob'
      })
      // console.log('data: ', data)
      const _url = URL.createObjectURL(data)
      ele.img_url = _url
    }
  }

  contentData.value = res

  console.log('contentData', res)
}

watch(() => route.query.receiver_id, (newId) => {
  // console.log(newId)
  receiver_id.value = newId

  loadContent()
  loadRemark()
},{
  immediate: true
  // flush: 'pre'
})

const coversationArea = ref('')

// 发送消息
const sendMsg = () => {
  window.api.sendText({
    sender_id: sender_id.value,
    receiver_id: receiver_id.value,
    type: 'message',
    message_type: 'text',
    content: coversationArea.value
  })
}

// 滚动条
const scrollbarRef = ref(null)

const scrollToBottom = () => {
  // console.log('height', scrollbarRef.value.wrapRef.scrollHeight)
  scrollbarRef.value.setScrollTop(scrollbarRef.value.wrapRef.scrollHeight)
}

let showCard = ref(false)
const fileList = ref([])
const fileInputRef = ref(null)

const openFolder = async (e) => {
  fileList.value = e.target.files

  if (fileList.value.length > 9) {
    console.log('不能大于9个')
    return
  }

  // console.log(fileList.value[0])
  showCard.value = true
  removedList.value.length = 0
}

// 删除一些文件
const removedList = ref([])
const removeFile = (index) => {
  console.log(index)
  removedList.value.push(index)
}

// 上传文件
const sendFiles = () => {
  for (let i = 0; i < fileList.value.length; i++) {
    if (!removedList.value.includes(i)) {

      const sender = sender_id.value
      const receiver = receiver_id.value
      const uploader = new Uploader(fileList.value[i], sender, receiver)
      uploader.startLoad().then(res => {
        console.log('completeUpload: ', res)
      }).catch(err => {
        console.log(err)
      })
    }
  }
}

const closeCard = () => {
  showCard.value = false
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

const download = () => {

}
</script>

<template>
  <div class="chat">
    <div class="top drag">
      <TopTools>
        <div class="title">{{ remark }}</div>
      </TopTools>
    </div>
    <div class="content">
      <el-scrollbar height="420px" ref="scrollbarRef">
        <template v-for="item in contentData" :key="item.message_id" >
          <template v-if="item.message_type === 1">
            <div :class="['layer', item.sender_id === sender_id ? 'right' : 'left']">
              <div class="profile">
                <img :src="item.avatar_url" alt="">
              </div>
              <div class="bubble">
                {{ item.content }}
              </div>
            </div>
          </template>
          <template v-if="item.message_type === 2">
            <div :class="['layer', item.sender_id === sender_id ? 'right' : 'left']">
              <div class="profile">
                <img :src="item.avatar_url" alt="">
              </div>
              <div class="image">
                <img :src="item.img_url" alt="" style="width: 100px; height: 75px;">
              </div>
            </div>
          </template>
          <template v-if="item.message_type === 4">
            <div :class="['layer', item.sender_id === sender_id ? 'right' : 'left']">
              <div class="profile">
                <img :src="item.avatar_url" alt="">
              </div>
              <div class="video">
                <video :src="item.img_url" style="width: 100px; height: 75px;"></video>
              </div>
            </div>
          </template>
        </template>
      </el-scrollbar>
    </div>
    <div class="text-area">
      <textarea type="text" v-model="coversationArea"></textarea>
      <button @click="sendMsg">发送</button>
      <button @click="scrollToBottom ">滚动</button>
      <label for="file-input" style="margin-left: 10px;">
        <font-awesome-icon :icon="['far', 'folder-closed']" />
      </label>
      <input ref="fileInputRef" type="file" id="file-input" @change="openFolder" multiple>
      <button @click="download">下载</button>
    </div>

    <Card :fileList="fileList" :showCard="showCard" @closeCard="closeCard" @removeFile="removeFile" @sendFiles="sendFiles" />
  </div>
</template>

<style scoped lang="scss">
.chat {
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  .top {
    position: relative;
    height: 60px;
    border-bottom: 1px solid #dddd;

    .title {
      position: absolute;
      top: 15px;
      left: 20px;
      font-size: 18px;
      color: #111;
    }
  }

  .content {
    padding-left: 30px;
    color: #111;
    height: 420px;

    .layer.left {
      display: flex;
      justify-content: left;
      margin: 20px 0;

      .profile {
        width:  35px;
        height: 35px;
        margin-right: 10px;

        img {
          width: 100%;
          height: 100%;
        }
      }

      .bubble {
        position: relative;
        max-width: 70%;
        padding: 6px 5px 8px 7px;
        border-radius: 5px;
        word-wrap: break-word;
        background-color: white;
        align-self: flex-start;

        &:hover {
          background-color: rgb(235, 235, 235);

          &::before {
            border-left-color: rgb(235, 235, 235);
          }
        }
      }

      .bubble::before {
        content: '';
        position: absolute;
        left: -5px;
        top: 7px;
        border: 7px solid transparent;
        border-right-color: white;
        border-left: 0;
      }
    }

    .layer.right {
      display: flex;
      flex-direction: row-reverse;
      justify-content: right;
      margin: 20px 0;

      .profile {
        width:  35px;
        height: 35px;
        margin: 0 30px 0 10px;

        img {
          width: 100%;
          height: 100%;
        }
      }

      .bubble {
        position: relative;
        max-width: 70%;
        padding: 6px 5px 8px 7px;
        border-radius: 5px;
        word-wrap: break-word;
        background-color: rgb(149, 236, 105);
        align-self: flex-start;

        &:hover {
          background-color: rgb(137, 217, 97);

          &::before {
            border-left-color: rgb(137, 217, 97);
          }
        }
      }

      .bubble::before {
        content: '';
        position: absolute;
        right: -5px;
        top: 7px;
        border: 7px solid transparent;
        border-left-color: rgb(149, 236, 105);
        border-right: 0;
      }
    }
  }

  .text-area {
    border-top: 1px solid #dddd;

    input[type="file"] {
      display: none;
    }
  }
}
</style>
