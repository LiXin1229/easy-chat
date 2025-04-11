<script setup>
import TopTools from '../Layout/TopTools.vue'
import { ref, watch } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const conversation_id = ref('')

watch(() => route.query.conversation_id, (newId) => {
  console.log(newId)
  conversation_id.value = newId
},{
  immediate: true
})

const coversationInput = ref('')

const sendMsg = () => {
  // window.api.sendText(coversationInput.value)
  window.api.sendText({
    user_id: '_3kyuejia',
    text: '你好'
  })
}
</script>

<template>
  <div class="chat">
    <div class="top drag">
      <TopTools>
        <div class="title">标题</div>
      </TopTools>
    </div>
    <div class="content">
      {{ conversation_id }}
    </div>
    <input type="text" v-model="coversationInput">
    <button @click="sendMsg">发送</button>
  </div>
</template>

<style scoped lang="scss">
.chat {
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  .top {
    height: 60px;
    border-bottom: 1px solid #dddd;

    // .title {}
  }
}
</style>
