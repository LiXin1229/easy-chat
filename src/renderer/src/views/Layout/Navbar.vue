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
  console.log(userStore.userInfo)
  img_url.value = userStore.userInfo.avatar_url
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
  </div>
</template>

<style scoped lang="scss">
.navbar {
  height: 100vh;
  width: 55px;
  background-color: rgb(46, 46, 46);
  padding-top: 35px;

  .profile {
    width: 35px;
    height: 35px;
    margin: 0 auto;
    margin-bottom: 30px;

    img {
      width: 100%;
      height: 100%;
    }
  }

  ul {

    li {
      text-align: center;
      height: 40px;
      cursor: pointer;

      .icon {
        font-size: 18px;
      }
    }
  }
}
</style>
