<script setup>
import { onMounted, onBeforeUnmount, reactive, ref, nextTick } from 'vue'
import SubTools from './SubTools.vue'
import DPlayer from 'dplayer'
import { component as Viewer } from 'v-viewer'
import 'viewerjs/dist/viewer.css'

const typeList = reactive([])
let currentIndex = ref(0)

onMounted(async () => {
  const { currentId, fileList } = await window.subAPI.ismounted()
  // type.value = getmediaType(currentId, fileList)
  currentIndex.value = fileList.findIndex(file => file.fileId === currentId)
  initFileList(fileList)
  initDp()

  window.subAPI.updateFiles((fileList, currentId) => {
    // type.value = getmediaType(currentId, fileList)
    currentIndex.value = fileList.findIndex(file => file.fileId === currentId)
    initFileList(fileList)
    initDp()
  })
})

const fileList = reactive([])

let viewer = ref(null)

const initFileList = (data) => {
  fileList.length = 0
  typeList.length = 0
  data.forEach(file => {
    fileList.push('/api/file/download/file/ori/' + file.fileId)
    typeList.push(file.fileType)
  })
  // console.log(fileList)
  // console.log(typeList)
}

const options = reactive({
  inline: true,
  toolbar: false,
  navbar: false,
  button: false,
  zoomRatio: 0.3,
  zoomOnWheel: true,
  tooltip: false, // 是否显示缩放百分比
  transition: false
})

const initViewer = (e) => {
  viewer.value = e
}

const player = ref(null)
let dp = ref(null)

const initDp = () => {
  dp.value = new DPlayer({
    container: player.value,
    video: {
      url: fileList[currentIndex.value],
      pic: fileList[currentIndex.value].replace('ori', 'min'),
      type: 'auto'
    },
    autoplay: false
  })
}

const turnPage = (num) => {
  // 计算新索引
  currentIndex.value = (currentIndex.value + num + fileList.length) % fileList.length

  if (viewer.value) {
    nextTick(() => viewer.value.update())
  }

  if (typeList[currentIndex.value] === 4) {
    destroyDp()
    initDp()
  }
}

const changeSize = (zoomRatio) => {
  viewer.value.zoom(zoomRatio, true)
}

let isOriSize = ref(false)

const resize = () => {
  if (!isOriSize.value) {
    viewer.value.zoomTo(1)
  } else {
    viewer.value.zoomTo(viewer.value.initialImageData.ratio, true)
  }
  isOriSize.value = !isOriSize.value
}

const rotate = () => {
  viewer.value.rotate(90, true)
}

const destroyDp = () => {
  if (dp.value) {
    dp.value.destroy()
    dp.value = null
  }
}

onBeforeUnmount(() => {
  if (viewer.value) {
    viewer.value.destroy()
  }
  destroyDp()
})
</script>

<template>
  <div class="media-window">
    <div class="top drag">
      <SubTools channel="media">
        <span class="item no-drag" @click="turnPage(-1)">
          <el-icon class="view-btn"><Back /></el-icon>
        </span>
        <span class="item no-drag" @click="turnPage(1)">
          <el-icon class="view-btn"><Right /></el-icon>
        </span>
        <span class="colunm" v-show="typeList[currentIndex] === 2">|</span>
        <span class="item no-drag" v-show="typeList[currentIndex] === 2" @click="changeSize(0.3)">
          <el-icon class="view-btn"><ZoomIn /></el-icon>
        </span>
        <span class="item no-drag" v-show="typeList[currentIndex] === 2" @click="changeSize(-0.3)">
          <el-icon class="view-btn"><ZoomOut /></el-icon>
        </span>
        <span class="item no-drag" v-show="typeList[currentIndex] === 2" @click="resize">
          <el-icon class="view-btn"><ScaleToOriginal /></el-icon>
        </span>
        <span class="colunm" v-show="typeList[currentIndex] === 2">|</span>
        <span class="item no-drag" v-show="typeList[currentIndex] === 2" @click="rotate">
          <el-icon class="view-btn"><RefreshRight /></el-icon>
        </span>
      </SubTools>
    </div>
    <div class="media-container">
      <Viewer
        :options="options"
        @inited="initViewer"
        :images="fileList"
        class="viewer"
        v-if="typeList[currentIndex] === 2"
      >
        <img :src="fileList[currentIndex]" alt="">
      </Viewer>
      <div ref="player" class="player" v-show="typeList[currentIndex] === 4" style="width: 100%; height: 100%;"></div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.media-window {
  .top {
    // position: relative;

    .item {
      display: inline-block;
      height: 32px;
      // margin: 8px 0;
      padding-top: 8px;
      width: 32px;
      text-align: center;
      // background-color: red;

      .view-btn {
        transform: scale(1.2);
      }

      &:hover {
        background-color: rgb(243, 243, 243);
      }
    }

    .colunm {
      display: inline-block;
      width: 4px;
      // position: absolute;
      transform: translateY(-15%);
      color: #dddd;
    }
  }

  .media-container {
    height: calc(100vh - 32px);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;

    :deep(.viewer-backdrop) {
      background: rgb(255, 255, 255);
    }
  }
}
</style>
