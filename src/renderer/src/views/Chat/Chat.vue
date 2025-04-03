<script setup>
import TopTools from '../Layout/TopTools.vue'
</script>

<template>
  <div class="chat">
    <div class="top drag">
      <TopTools>
        <div class="title">标题</div>
      </TopTools>
    </div>
    <div class="content">

    </div>
  </div>
</template>

<style scoped lang="scss">
.chat {
  height: 100vh;
  width: 520px;
  background-color: rgb(245, 245, 245);

  .top {
    height: 60px;

    .title {

    }
  }
}
</style>
