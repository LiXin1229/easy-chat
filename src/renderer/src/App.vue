<script setup>
const ipcHandle = () => window.electron.ipcRenderer.send('ping')

</script>
<template>
  <div class="App">
    <span>123</span>
    <button @click="() => ipcHandle()">ipctest</button>
  </div>
</template>
