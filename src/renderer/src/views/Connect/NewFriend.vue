<script setup>
const { friend } = defineProps(['friend'])
</script>

<template>
  <div class="newfriend-card">
    <div class="profile">
      <img :src="friend.profile_img" alt="">
      <div>
        <div class="nickname">
          {{ friend.nickname }}
        </div>
        <div class="selfIntro">
          {{ friend.selfIntro }}
        </div>
      </div>
    </div>
    <div class="status">
      已添加
    </div>
  </div>
</template>

<style scoped lang="scss">
.newfriend-card {
  display: flex;
  justify-content: space-between;
  padding: 15px 0;
  border-bottom: 1px solid #dddd;

  .profile {
    width: 250px;
    height: 50px;
    display: flex;
    justify-content: left;

    img {
      width: 50px;
      height: 50px;
      margin-right: 10px;
    }

    .nickname, .selfIntro {
      height: 25px;
      line-height: 25px;
      font-size: 12px;
      color: #111;
    }

    .selfIntro {
      color: var(--text1);
    }
  }

  .status {
    display: flex;
    justify-content: right;
    width: 80px;
    line-height: 50px;
    font-size: 12px;
    color: var(--text1);
  }
}
</style>
