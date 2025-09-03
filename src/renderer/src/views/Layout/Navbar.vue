<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUser } from '../../stores/user'

const router = useRouter()
const userStore = useUser()

let activeBar = ref('')
let img_url = ref('')

const changeActive = (active) => {
  if (activeBar.value === active) return
  activeBar.value = active
  router.replace({
    path: '/layout/' + active
  })
}

const loadProfile = () => {
  // console.log('loadProfile', userStore.userInfo)
  img_url.value = userStore.userInfo.avatar_url
}

let showBar = ref(false)
const openBar = () => {
  showBar.value = true
}

const hideBar = () => {
  showBar.value = false
}

const openSetting = () => {
  window.api.subWindow({
    windowId: 'setting',
    title: '设置',
    path: '/setting',
    width: 560,
    height: 480,
    resizable: false,
    maximizable: false
  })
}

onMounted(() => {
  changeActive('chatIndex')
  loadProfile()
})
</script>

<template>
  <div class="navbar">
    <div class="profile">
      <img :src="img_url" alt="">
    </div>
    <div class="bar-container">
      <ul class="no-drag">
        <li @click="changeActive('chatIndex')">
          <font-awesome-icon v-if="activeBar === 'chatIndex'" class="icon" :icon="['fas', 'comment']" style="color: var(--green);"/>
          <font-awesome-icon v-else class="icon" :icon="['far', 'comment']" style="color: rgb(171, 171, 171)"/>
        </li>
        <li @click="changeActive('connectIndex')">
          <font-awesome-icon v-if="activeBar === 'connectIndex'" class="icon" :icon="['fas', 'user']" style="color: var(--green);"/>
          <font-awesome-icon v-else class="icon" :icon="['far', 'user']" style="color: rgb(171, 171, 171)"/>
        </li>
      </ul>
      <ul class="no-drag">
        <li @click="openBar()" v-click-outside="hideBar"  class="bottom-btn">
          <font-awesome-icon class="icon" :icon="['fas', 'bars']" style="color: rgb(171, 171, 171)" />
        </li>
      </ul>
    </div>
    <div class="bottom-bar no-drag" v-if="showBar">
      <ul>
        <li class="bar-item">迁移与备份</li>
        <li class="bar-item">锁定</li>
        <li class="bar-item">意见反馈</li>
        <li class="bar-item" @click="openSetting">设置</li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.navbar {
  position: relative;
  height: 100vh;
  width: 55px;
  background-color: rgb(46, 46, 46);
  padding-top: 35px;

  .profile {
    width: 35px;
    height: 35px;
    margin: 0 auto;
    margin-bottom: 20px;

    img {
      width: 100%;
      height: 100%;
    }
  }

  .bar-container {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: calc(100vh - 95px);

    ul {
      li {
        text-align: center;
        height: 40px;
        cursor: pointer;
        line-height: 40px;

        .icon {
          font-size: 18px;
        }
      }
    }
  }

  .bottom-bar {
    position: absolute;
    left: 55px;
    bottom: 20px;
    z-index: 100;
    cursor: default;

    .bar-item {
      width: 120px;
      height: 40px;
      padding-left: 10px;
      background-color: rgb(41, 41, 42);
      line-height: 40px;
      text-align: left;
      color: rgb(140, 140, 140);

      &:hover {
        background-color: rgb(47, 48, 52);
      }
    }
  }
}
</style>
