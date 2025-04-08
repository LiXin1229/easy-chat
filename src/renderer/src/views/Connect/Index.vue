<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ConnectList from './ConnectList.vue'

const router = useRouter()

onMounted(() => {
  router.push('/layout/connectIndex/blank')
})
</script>

<template>
  <div class="connect-list">
    <ConnectList />
  </div>
  <div class="connect-content">
    <router-view></router-view>
  </div>
</template>

<style scoped lang="scss">
.connect-list {
  border-right: 0.5px solid #ddde;
}
</style>
