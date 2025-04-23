<script setup>
import { ref, watchEffect } from 'vue'

const { fileList, showCard, alreadyFileIndex } = defineProps(['fileList', 'showCard', 'alreadyFileIndex'])

let centerDialogVisible = ref(false)
let removedList = ref([]) // 删除的文件

const emits = defineEmits(['closeCard', 'removeFile', 'sendFiles'])

const remove = (fileHash) => {
  removedList.value.push(fileHash)
  emits('removeFile', fileHash)
}

const submit = () => {
  emits('sendFiles')
  close()
}

const close = () => {
  centerDialogVisible.value = false
  removedList.value = []
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false
  if (removedList.value.length === fileList.length) close()
})
</script>

<template>
  <div class="card">
    <el-dialog v-model="centerDialogVisible" title="发送给：" width="500" center :before-close="close">
      <span>
        <div v-for="(file, index) in fileList" :key="index">
          <div v-if="!removedList.includes(index)" @click="remove(index)">
            {{ file.name }}
          </div>
          <div>
            {{ file.size }}
          </div>
        </div>
      </span>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="close">
            取消
          </el-button>
          <el-button type="primary" @click="submit">
            确认
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped lang="scss">
.card {
  position: absolute;
  width: 200px;
  height: 400px;
}
</style>
