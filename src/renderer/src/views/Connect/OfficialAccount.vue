<script setup>
import TopTools from '../Layout/TopTools.vue'
</script>

<template>
  <div class="officialAccount">
    <div class="top drag">
      <TopTools>
        <div class="title">公众号</div>
      </TopTools>
    </div>
    <div class="content">

    </div>
  </div>
</template>

<style scoped lang="scss">
.officialAccount {
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  .top {
    height: 60px;
    border-bottom: 1px solid #dddd;
  }
}
</style>
