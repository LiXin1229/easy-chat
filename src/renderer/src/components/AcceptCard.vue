<script setup>
import { watchEffect, ref, reactive } from 'vue'
import { setChatAPI } from '../api/chat'
import { useUser } from '../stores/user'
import { useConnectors } from '../stores/connect'
import { acceptConnectorAPI } from '../api/connect'

const { showCard, wx_id } = defineProps(['showCard', 'wx_id'])

let centerDialogVisible = ref(false)

const UserStore = useUser()
const connectorsStore = useConnectors()

const formData = reactive({
  remark: '',
  sender_id: '',
  receiver_id: ''
})

const submit = async () => {
  close()
  const { data } = await acceptConnectorAPI(formData)

  if (data.message === '添加成功') {
    await setChatAPI(data.user1_id, data.user2_id)
    connectorsStore.loadAllConnectors()

  }
}

const emits = defineEmits(['closeCard'])

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false

  Object.assign(formData, {
    sender_id: UserStore.userInfo.wx_id,
    receiver_id: wx_id
  })
})
</script>

<template>
  <div class="application-card">
    <el-dialog v-model="centerDialogVisible" title="通过朋友验证" width="360" center :before-close="close" class="dialog">
      <div class="text">
        备注名
      </div>
      <el-input
        clearable
        class="input"
        v-model="formData.remark"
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
