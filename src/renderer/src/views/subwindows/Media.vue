<script setup>
import { onMounted, reactive, ref } from 'vue'
import SubTools from './SubTools.vue'

let type = ref(0)
let currentIndex = ref(0)

onMounted(async () => {
  const { currentId, fileList } = await window.subAPI.ismounted()
  type.value = getmediaType(currentId, fileList)
  currentIndex.value = +fileList.findIndex(file => file.fileId === currentId)
  initFileList(fileList)

  window.subAPI.updateFiles((fileList, currentId) => {
    type.value = getmediaType(currentId, fileList)
    currentIndex.value = fileList.findIndex(file => file.fileId === currentId)
    initFileList(fileList)
  })
})

const fileList = reactive([])

const initFileList = (data) => {
  fileList.length = 0
  data.forEach(file => {
    fileList.push('/api/file/download/file/ori/' + file.fileId)
  })
  console.log(fileList)
}

let imageRef = ref(null)

const getmediaType = (id, list) => {
  return list.find(ele => ele.fileId === id).fileType
}
</script>

<template>
  <div class="media-window">
    <div class="top drag">
      <SubTools channel="media" />
    </div>
    <div>
      <!-- <img v-if="type === 2" :src="img_url" class="content"> -->
      <!-- <video v-if="type === 4" :src="img_url" class="content" controls></video> -->
      <el-image-viewer
        ref="imageRef"
        :initial-index="currentIndex"
        :url-list="fileList"
        show-progress
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.media-window {
  .content {
    width: 960px;
  }
}
</style>
