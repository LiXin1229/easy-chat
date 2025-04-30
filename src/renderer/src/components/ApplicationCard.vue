<script setup>
import { watchEffect, ref, reactive } from 'vue'
import { useUser } from '../stores/user'
import { applicateConnectorAPI } from '../api/connect'

const { showCard, wx_id, nickname } = defineProps(['showCard', 'wx_id', 'nickname'])

let centerDialogVisible = ref(false)

const target_info = reactive({})
const UserStore = useUser()

const formData = reactive({
  introduction: '',
  remark: '',
  sender_id: '',
  receiver_id: ''
})

const submit = async () => {
  await applicateConnectorAPI(formData)

  close()
}

const emits = defineEmits(['closeCard'])

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false

  Object.assign(target_info, {
    wx_id: wx_id,
    nickname : nickname
  })

  formData.introduction = '我是' + UserStore.userInfo.nickname
  formData.sender_id = UserStore.userInfo.wx_id
  formData.receiver_id = wx_id
})
</script>

<template>
  <div class="application-card">
    <el-dialog v-model="centerDialogVisible" title="申请添加朋友" width="360" center :before-close="close" class="dialog">
      <div class="text">
        发送添加好友申请
      </div>
      <el-input
        clearable
        class="input"
        v-model="formData.introduction"
      ></el-input>
      <div class="text">
        备注名
      </div>
      <el-input
        clearable
        class="input"
        v-model="formData.remark"
        :placeholder="target_info.nickname"
      ></el-input>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submit">
            确定
          </el-button>
          <el-button @click="close">
            取消
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.application-card {
  :deep(.dialog) {
    background-color: #ededed;

    .text {
      color: var(--text1);
      font-size: 13px;
      margin: 10px 0;
    }
  }
}
</style>
