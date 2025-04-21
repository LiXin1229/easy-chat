<script setup>
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import request from '../utils/request'
import { useUser } from '../stores/user'
import { storeToRefs } from 'pinia'

let type = ref(0)
let id = ref(0)
const fileIdList = reactive([])

onMounted(async () => {
  const { currentId, fileList } = await window.api.ismounted()
  type.value = getmediaType(currentId, fileList)
  id.value = currentId
  Object.assign(fileIdList, fileList)

  window.api.updateFiles((fileList, currentId) => {
    type.value = getmediaType(currentId, fileList)
    id.value = currentId
    Object.assign(fileIdList, fileList)
    downloadImg(currentId)
  })

  downloadImg(currentId)
})

let img_url = ref(null)

const downloadImg = async (message_id) => {
  clearUrl()
  console.log(message_id)

  const userStore = useUser()
  const { getToken } = storeToRefs(userStore)

  const token = getToken.value
  console.log(token)
  const { data } = await request({
    url: '/file/download/file/ori',
    method: 'GET',
    params: {
      message_id
    },
    headers: {
      'Authorization': `Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJwaG9uZSI6IjE3MzcwMTA5NzYwIiwiaWF0IjoxNzQ1MjMxOTQ1LCJleHAiOjE3NDUzMTgzNDV9.oIrs7KjT5OAe46m4qeoPH1et6K3MbI9eNOYt18Wtdkw`
    },
    responseType: 'blob'
  })
  img_url.value = URL.createObjectURL(data)
}

const getmediaType = (id, list) => {
  return list.find(ele => ele.fileId === id).fileType
}

const clearUrl = () => {
  if (img_url.value) {
    URL.revokeObjectURL(img_url.value)
  }
}

onUnmounted(() => {
  clearUrl()
})
</script>

<template>
  <div class="media-window">
    <img v-if="type === 2" :src="img_url" alt="" class="content">
    <video v-if="type === 4" :src="img_url" class="content" controls></video>
  </div>
</template>

<style scoped lang="scss">
.media-window {
  .content {
    width: 960px;
  }
}
</style>
