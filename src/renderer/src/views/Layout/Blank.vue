<script setup>
import TopTools from './TopTools.vue'
</script>

<template>
  <div class="blank">
    <div class="top drag">
      <TopTools>
        <div class="title"></div>
      </TopTools>
    </div>
    <div class="content">
      <img src="../../assets/img/bg.png" alt="">
    </div>
  </div>
</template>

<style scoped lang="scss">
.blank {
  position: relative;
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  .top {
    height: 60px;
  }

  .content {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 100px;
    height: 100px;

    img {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
