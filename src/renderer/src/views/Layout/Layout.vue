<script setup lang="ts">
import Navbar from './Navbar.vue'
import Contact from '../Chat/Contact.vue'
import Chat from '../Chat/Chat.vue'
</script>

<template>
  <div class="layout">
    <div class="navbar drag">
      <Navbar />
    </div>
    <div class="main-content">
      <div class="chat-list">
        <Contact />
      </div>
      <div class="chat-content">
        <Chat />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.layout {
  display: flex;
  justify-content: left;

  .main-content {
    display: flex;
    justify-content: left;

    .chat-list {
      border-right: 1.5px solid #ccc;
    }
  }
}
</style>

