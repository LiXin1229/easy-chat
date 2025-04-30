<script setup>
import { useRouter} from 'vue-router'
const router = useRouter()
const { friend } = defineProps(['friend'])

const handleClick = (wx_id, remark) => {
  remark = remark || friend.nickname
  router.push({
    name: 'connectorDetail',
    params: {
      wx_id,
      remark,
      isfromNewfriend: 'true'
    }
  })
}
</script>

<template>
  <div class="newfriend-card" @click="handleClick(friend.wx_id, friend.remark)">
    <div class="profile">
      <img :src="friend.avatar_url" alt="">
      <div>
        <div class="nickname">
          {{ friend.nickname }}
        </div>
        <div class="selfIntro">
          {{ friend.introduction }}
        </div>
      </div>
    </div>
    <div class="status">
      {{ friend.relation_status === 0 ? '已添加' : '申请中' }}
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
