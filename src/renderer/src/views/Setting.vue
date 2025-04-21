<script setup>
import { onMounted, ref } from 'vue'

let wx_id = ref('')

onMounted(async () => {
  const user_id = await window.api.initSetting()
  console.log(user_id)
  wx_id.value = user_id
})
</script>

<template>
  <div>{{ wx_id }}</div>
</template>

<style scoped lang="scss">

</style>
