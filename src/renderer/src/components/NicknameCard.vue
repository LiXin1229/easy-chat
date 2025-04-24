<script setup>
import { watchEffect, ref } from 'vue'
import 'vue-cropper/dist/index.css'
import request from '../utils/request'

const { showCard, wx_id, nickname } = defineProps(['showCard', 'wx_id', 'nickname'])

let centerDialogVisible = ref(false)

let _nickname = ref('')

const submit = async () => {
  if (_nickname.value === nickname) {
    close()
    return
  }

  await request({
    url: '/setting/update/nickname',
    params: {
      wx_id: wx_id,
      new_nickname: _nickname.value
    },
    showMessage: true
  })

  close()
}

const emits = defineEmits(['closeCard'])

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false

  _nickname.value = nickname
})
</script>

<template>
  <div class="card">
    <el-dialog v-model="centerDialogVisible" title="设置昵称" width="500" center :before-close="close" class="dialog">
      <el-input
        clearable
        class="input"
        size="small"
        v-model="_nickname"
      ></el-input>
      <template #footer>
        <div class="dialog-footer">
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
}
</style>
