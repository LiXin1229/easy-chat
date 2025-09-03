<script setup>
import { watchEffect, ref, reactive } from 'vue'
import { VueCropper }  from "vue-cropper"
import 'vue-cropper/dist/index.css'
import request from '../utils/request'

const { showCard, img, wx_id } = defineProps(['showCard', 'img', 'wx_id'])

let temp_url = ref('')
let centerDialogVisible = ref(false)

const cropper = ref('')

const option = reactive({
  wx_id: wx_id,
  img: temp_url, // 本地图片地址或网络地址
  info: false, // 截图框的大小信息
  autoCrop: true, // 是否开启截图框
  full: false, // 是否输出原图比例
  infoTrue: false, // true 为展示真实输出图片宽高 false 展示看到的截图框宽高
  canMove: true, // 图片是否可移动
  canMoveBox: false, // 截图框是否能移动
  fixed: true, // 是否开启截图框固定比例
  fixedNumber: [1, 1], // 截图框比例
  fillColor: '#ffffff', // 背景填充颜色
  fixedBox: true, // 是否固定截图框大小
})

const upload = (e) => {
  const file = e.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (event) => {
      option.img = event.target.result
    }
    reader.readAsDataURL(file)
  }
}

const submit = () => {
  cropper.value.getCropBlob(async data => {
    console.log(data)

    const formData = new FormData()
    formData.append('file', data)

    await request({
      url: '/setting/upload/avatar',
      method: 'post',
      params: {
        uploadId: wx_id
      },
      data: formData,
      showMessage: true
    })

    close()
  })
}

const emits = defineEmits(['closeCard'])

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false

  temp_url.value = img
})
</script>

<template>
  <div class="card">
    <el-dialog v-model="centerDialogVisible" title="更换头像" width="500" center :before-close="close" class="dialog">
      <vue-cropper
        ref="cropper"
        :img="option.img"
        :info="option.info"
        :autoCrop="option.autoCrop"
        :full="option.full"
        :infoTrue="option.infoTrue"
        :canMove="option.canMove"
        :canMoveBox="option.canMoveBox"
        :fixed="option.fixed"
        :fixedNumber="option.fixedNumber"
        :fillColor="option.fillColor"
        :fixedBox="option.fixedBox"
        class="cropper"
      ></vue-cropper>
      <template #footer>
        <div class="dialog-footer">
          <label for="file-input" style="margin-right: 10px;">
            <span class="upload-btn">上传</span>
          </label>
          <input ref="fileInputRef" type="file" id="file-input" @change="upload">
          <el-button type="primary" @click="submit">
            确定
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.card {
  position: relative;

  :deep(.dialog) {
    width: 300px;

    .cropper {
      margin: 0 auto;
      width: 200px;
      height: 200px;
    }
  }

  .upload-btn {
    transform: translateY(2px);
    display: inline-block;
    width: 60px;
    height: 33px;
    line-height: 33px;
    background-color: white;
    border: 1px solid #dddd;
    border-radius: 4px;
    color: rgb(124, 126, 130);
    font-weight: bold;

    &:hover {
      color: var(--green) !important;
      background-color: rgb(230, 249, 239);
      border-color: rgb(181, 236, 207);
    }
  }

  #file-input {
    display: none;
  }
}
</style>
