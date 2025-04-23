<script setup>
import { onMounted, ref } from 'vue'
import SettingCard from '../../components/SettingCard.vue'

let wx_id = ref('')
let nickname = ref('')
let img_url = ref('')

const initUserInfo = async () => {
  const data = await window.subAPI.getUserInfo('setting')
  wx_id.value = data.user_id
  nickname.value = data.nickname
  img_url.value = data.avatar_url
}

let showCard = ref(false)

const setProfile = () => {
  showCard.value = true
}

const closeCard = () => {
  showCard.value = false
}

onMounted(() => {
  initUserInfo()
})
</script>

<template>
  <div class="setting-account">
    <div class="userCard">
      <div class="profile">
        <img :src="img_url" alt="" @click="setProfile">
      </div>
      <div class="detail">
        <div class="nickname">{{ nickname }}</div>
        <div class="user_id">微信号: {{ wx_id }}</div>
      </div>
    </div>
    <div class="autoLogin">
      <div class="zidong">自动登录</div>
      <div class="weikaiqi">
        <div class="top">未开启</div>
        <div class="bottom">开启后，在本机登录微信无需手机确认。可在手机上开启</div>
      </div>
    </div>
    <div class="logout">退出登录</div>

    <SettingCard :showCard="showCard" @closeCard="closeCard" :img="img_url" :wx_id="wx_id" />
  </div>
</template>

<style scoped lang="scss">
.setting-account {
  width: 100%;
  height: calc(100vh - 66px);
  padding: 10px 50px;
  cursor: default;

  .userCard {
    display: flex;
    justify-content: left;
    background-color: white;
    height: 150px;
    padding: 50px 20px;

    .profile {
      width: 50px;
      height: 50px;
      margin-right: 20px;

      img {
        width: 100%;
        height: 100%;
      }
    }

    .detail {
      .nickname {
        font-size: 20px;
        color: #222;
        margin-bottom: 3px;
      }

      .user_id {
        font-size: 12px;
        color: rgb(200, 200, 200);
      }
    }
  }

  .autoLogin {
    display: flex;
    justify-content: space-between;
    padding: 30px;
    padding-right: 20px;
    color: #222;

    .zidong {
      width: 120px;
    }

    .bottom {
      margin-top: 10px;
      color: rgb(200, 200, 200);
      font-size: 12px;
    }
  }

  .logout {
    margin: 0 auto;
    width: 110px;
    height: 32px;
    border-radius: 5px;
    background-color: rgb(233, 233, 233);
    text-align: center;
    line-height: 32px;
    color: #222;

    &:hover {
      background-color: rgb(210, 210, 210);
    }
  }
}
</style>
