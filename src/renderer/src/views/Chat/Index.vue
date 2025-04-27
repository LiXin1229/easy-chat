<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ChatList from './ChatList.vue'

const router = useRouter()

onMounted(() => {
  router.push({
    name: 'chatBlank'
  })
})
</script>

<template>
  <div class="chat-list">
    <ChatList />
  </div>
  <div class="chat-content">
    <router-view></router-view>
  </div>
</template>

<style scoped lang="scss">
.chat-list {
  border-right: 0.5px solid #ddde;
}
</style>
