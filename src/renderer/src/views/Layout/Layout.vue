<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import Navbar from './Navbar.vue'

const router = useRouter()

onMounted(() => {
  router.push('/layout/chatIndex')
})
</script>

<template>
  <div class="layout">
    <div class="navbar drag">
      <Navbar />
    </div>
    <div class="main-content">
      <router-view></router-view>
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
  }
}
</style>

