<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SubTools from './SubTools.vue'

const router = useRouter()
// let wx_id = ref('')

let activeBar = ref('')

const handleClick = (name) => {
  activeBar.value = name
  router.push({
    name: activeBar.value
  })
}

onMounted(async () => {
  // const user_id = await window.subAPI.initSetting()
  // console.log(user_id)
  // wx_id.value = user_id
  handleClick('setting-account')
})
</script>

<template>
  <div class="setting-window">
    <div class="top drag">
      <SubTools channel="setting">
        <div class="title">设置</div>
      </SubTools>
    </div>
    <div class="content">
      <div class="navbar">
        <div :class="['nav-item', activeBar === 'setting-account' && 'active']" @click="handleClick('setting-account')">
          <div>账号设置</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-message' && 'active']" @click="handleClick('setting-message')">
          <div>消息通知</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-common' && 'active']" @click="handleClick('setting-common')">
          <div>通用设置</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-file' && 'active']" @click="handleClick('setting-file')">
          <div>文件管理</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-key' && 'active']" @click="handleClick('setting-key')">
          <div>快捷键</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-plug' && 'active']" @click="handleClick('setting-plug')">
          <div>插件</div>
        </div>
        <div :class="['nav-item', activeBar === 'setting-about' && 'active']" @click="handleClick('setting-about')">
          <div>关于微信</div>
        </div>
      </div>
      <router-view></router-view>
    </div>
  </div>
</template>

<style scoped lang="scss">
.setting-window {
  background-color: rgb(245, 245, 245);

  .top {
    height: 36px;
    line-height: 36px;

    .title {
      margin-left: 10px;
      color: rgb(153, 153, 153);
    }
  }

  .content {
    display: flex;
    justify-content: space-between;
    height: calc(100vh - 66px);
    width: 100vw;
    padding-top: 30px;

    .navbar {
      border-right: 1px solid #dddd;

      .nav-item {
        width: 100px;
        height: 35px;
        cursor: default;
        color: #222;

        div {
          width: 98px;
          text-align: center;
          height: 35px;
          line-height: 35px;
          color: inherit;
        }
      }
    }

    .active {
      color: var(--green) !important;
      border-right: 2px solid var(--green);
    }
  }
}
</style>
