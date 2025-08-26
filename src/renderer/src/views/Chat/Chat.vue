<script setup>
import TopTools from '../Layout/TopTools.vue'
import Uploader from '../../utils/uploader'
import { nextTick, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import FileCard from '../../components/FileCard.vue'
import CustTextarea from '../../components/CustTextarea.vue'
import { useChat } from '../../stores/chat'
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'

const route = useRoute()
const chatStore = useChat()
const connectorsStore = useConnectors()

const { sender_id, loadContent: contentData } = storeToRefs(chatStore)
const receiver_id = ref('')

// 对方 remark
const remark = ref('')
const loadRemark = () => {
  const receiver = connectorsStore.connectorsList.find(i => i.wx_id === receiver_id.value)
  remark.value = receiver.remark || receiver.nickname
}

let innerRef = ref(null)
// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    innerRef.value.scrollTop = 0
  })
}

watch(() => route.query.receiver_id, (newId) => {
  receiver_id.value = newId
  // console.log(contentData.value)

  loadRemark()
  scrollToBottom()
},{
  immediate: true
})

watch(() => contentData.value.length, (length) => {
  scrollToBottom()
})

const coversationArea = ref('')

// 发送消息
const sendMsg = () => {
  if (!coversationArea.value.trim()) return

  window.api.sendText({
    sender_id: sender_id.value,
    receiver_id: receiver_id.value,
    type: 'message',
    message_type: 'text',
    content: coversationArea.value
  })
  coversationArea.value = ''
}

const keydownHandel = (e) => {
  if (!e.shiftKey) {
    e.preventDefault()
    sendMsg()
  }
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

const openNewWindow = async (message_id) => {
  let showFileList = contentData.value.filter(ele => {
    return (ele.message_type === 2 || ele.message_type === 4)
  })
  showFileList = showFileList.map(file => {
    return {
      fileId: file.message_id,
      fileType: file.message_type
    }
  })

  window.api.subWindow({
    windowId: 'media',
    title: '图片查看',
    path: '/media'
  })

  window.subAPI.loadFiles(showFileList, message_id)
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
      <!-- <el-scrollbar height="420px" ref="scrollbarRef">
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
                <img :src="item.avatar_url" alt="" @load="scrollToBottom">
              </div>
              <div class="image" @click="openNewWindow(item.message_id)">
                <img :src="item.img_url">
              </div>
            </div>
          </template>
          <template v-if="item.message_type === 4">
            <div :class="['layer', item.sender_id === sender_id ? 'right' : 'left']">
              <div class="profile">
                <img :src="item.avatar_url" alt="" @load="scrollToBottom">
              </div>
              <div class="video" @click="openNewWindow(item.message_id)">
                <font-awesome-icon :icon="['far', 'circle-play']" class="play-btn" style="color: rgb(176, 176, 176);" />
                <img :src="item.img_url">
              </div>
            </div>
          </template>
        </template>
      </el-scrollbar> -->
      <div class="inner" ref="innerRef">
        <div v-for="item in contentData" :key="item.message_id" >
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
              <div class="image" @click="openNewWindow(item.message_id)">
                <img :src="item.img_url">
              </div>
            </div>
          </template>
          <template v-if="item.message_type === 4">
            <div :class="['layer', item.sender_id === sender_id ? 'right' : 'left']">
              <div class="profile">
                <img :src="item.avatar_url" alt="">
              </div>
              <div class="video" @click="openNewWindow(item.message_id)">
                <font-awesome-icon :icon="['far', 'circle-play']" class="play-btn" style="color: rgb(176, 176, 176);" />
                <img :src="item.img_url">
              </div>
            </div>
          </template>
        </div>
      </div>
    </div>
    <div class="text-area">
      <div class="tools">
        <div class="send-file">
          <label for="file-input">
            <font-awesome-icon :icon="['far', 'folder-closed']" class="icon" />
          </label>
          <input ref="fileInputRef" type="file" id="file-input" @change="openFolder" multiple>
        </div>
      </div>
      <!-- <textarea type="text" v-model="coversationArea"></textarea> -->
      <cust-textarea
        v-model="coversationArea"
        resize="none"
        type="textarea"
        input-style="height: calc(180px - 50px - 30px); box-shadow: none; background-color: rgb(245, 245, 245); font-size: 16px;"
        @keydown.stop.enter="keydownHandel($event)"
      />
      <div class="bottom">
        <div class="submit-btn" @click="sendMsg">发送(S)</div>
      </div>
    </div>

    <FileCard :fileList="fileList" :showCard="showCard" @closeCard="closeCard" @removeFile="removeFile" @sendFiles="sendFiles" />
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
    height: calc(100vh - 60px - 180px);
    display: flex;

    .inner {
      overflow-y: auto;
      display: flex;
      flex-direction: column-reverse;
      width: 100%;
      padding-bottom: 15px;
    }

    .layer.left {
      display: flex;
      justify-content: left;
      margin: 10px 0;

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
      margin: 10px 0;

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

    .image {
      img {
        border-radius: 5px;
        width: 160px;
        cursor: pointer;
      }
    }

    .video {
      position: relative;
      .play-btn {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 30px;
      }

      img {
        border-radius: 5px;
        width: 160px;
        cursor: pointer;
      }
    }
  }

  .text-area {
    border-top: 1px solid #dddd;
    height: 200px;
    background-color: rgb(245, 245, 245);

    .tools {
      height: 30px;
      display: flex;
      align-items: center;
      padding: 0 15px;

      .icon {
        width: 16px;
        height: 16px;
      }

      .send-file {
        display: flex;
        justify-content: center;
        align-items: center;

        input[type="file"] {
          display: none;
        }
      }
    }

    .bottom {
      display: flex;
      justify-content: flex-end;
      padding: 5px 20px;

      .submit-btn {
        background-color: rgb(233, 233, 233);
        color: var(--green);
        width: 100px;
        height: 32px;
        line-height: 32px;
        text-align: center;
      }
    }
  }
}
</style>
