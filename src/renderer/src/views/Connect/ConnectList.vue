<script setup>
import Search from '../Layout/Search.vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleClick = (path) => {
  router.push({
    path: path
  })
}
</script>

<template>
  <div class="connect-list">
    <Search />
    <el-scrollbar height="calc(100vh - 60px)">
      <div class="address-book">
        <div class="box">
          <font-awesome-icon :icon="['fas', 'user-group']" style="color: #333;" />
          通讯录管理</div>
      </div>
      <div class="font-title">新的朋友</div>
      <div class="demo-item" @click="handleClick('newfriends')">
        <div class="profile">
          <img src="../../assets/img/头像1.jpg" alt="">
        </div>
        <div class="item-name">
          新的朋友
        </div>
      </div>
      <div class="font-title">公众号</div>
      <div class="demo-item" @click="handleClick('officialAccount')">
        <div class="profile">
          <img src="../../assets/img/头像1.jpg" alt="">
        </div>
        <div class="item-name">
          公众号
        </div>
      </div>
      <div v-for="item in 20" :key="item" class="demo-item">{{ item }}</div>
    </el-scrollbar>
  </div>
</template>

<style scoped lang="scss">
.connect-list {
  height: 100vh;
  width: 220px;
  background-color: rgb(231, 230, 230);

  .address-book {
    padding: 15px;
    margin-bottom: 10px;

    .box {
      width: 100%;
      height: 35px;
      background-color: rgb(255, 255, 255);
      text-align: center;
      line-height: 35px;
      color: #333;
    }
  }

  .font-title {
    font-size: 12px;
    margin-top: 15px;
    padding-left: 10px;
    color: var(--text1)
  }

  .demo-item {
    display: flex;
    justify-content: left;
    position: relative;
    height: 60px;
    padding: 10px;

    .profile {
      width: 35px;
      height: 35px;

      img {
        width: 100%;
      }
    }

    .item-name {
      position: absolute;
      top: 50%;
      left: 60px;
      transform: translateY(-50%);
      color: #333;
    }
  }
}
</style>
