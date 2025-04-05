<script setup>
import ChatList from './ChatList.vue'
import Chat from './Chat.vue'
</script>

<template>
  <div class="chat-list">
    <ChatList />
  </div>
  <div class="chat-content">
    <Chat />
  </div>
</template>

<style scoped lang="scss">
.chat-list {
  border-right: 0.5px solid #ddde;
}
</style>
