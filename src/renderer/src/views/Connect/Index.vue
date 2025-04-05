<script setup>
import ConnectList from './ConnectList.vue'
import Connect from './Connect.vue'
</script>

<template>
  <div class="connect-list">
    <ConnectList />
  </div>
  <div class="connect-content">
    <Connect />
  </div>
</template>

<style scoped lang="scss">
.connect-list {
  border-right: 0.5px solid #ddde;
}
</style>
