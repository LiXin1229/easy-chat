<script setup>
import TopTools from '../Layout/TopTools.vue'
import NewFriend from './NewFriend.vue'
import { onMounted } from 'vue'
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'

const ConnectorsStore = useConnectors()
const { newFriends } = storeToRefs(ConnectorsStore)

onMounted(() => {
  // console.log(newFriends.value)
})
</script>

<template>
  <div class="newfriends">
    <div class="top drag">
      <TopTools>
        <div class="title">新的朋友</div>
      </TopTools>
    </div>
    <div class="content">
      <div class="new-friend" v-for="friend in newFriends" :key="friend.id">
        <NewFriend :friend="friend" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.newfriends {
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  .top {
    height: 60px;
    border-bottom: 1px solid #dddd;
  }

  .title {
    margin-left: 30px;
    font-size: 18px;
    color: #111;
  }

  .content {
    padding: 0 85px;
  }
}
</style>
