<script setup>
import { ref, watchEffect } from 'vue'

const { showCard } = defineProps(['fileList', 'showCard'])

let centerDialogVisible = ref(false)

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false
})

const emits = defineEmits(['closeCard', 'removeFile', 'sendFiles'])

const remove = (lastModified) => {
  emits('removeFile', lastModified)
}

const submit = () => {
  emits('sendFiles')
  close()
}

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard', false)
}
</script>

<template>
  <div class="card">
    <el-dialog v-model="centerDialogVisible" title="Warning" width="500" center :before-close="close">
      <span>
        <div v-for="file in fileList" :key="file.lastModified" @click="remove(file.lastModified)">
          {{ file.name }}
        </div>
      </span>
      <template #footer>
        <div class="dialog-footer">
          <el-button>Cancel</el-button>
          <el-button type="primary" @click="submit">
            Confirm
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
