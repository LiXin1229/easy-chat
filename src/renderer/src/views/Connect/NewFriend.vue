<script setup>
import { ref } from 'vue'
import AcceptCard from '../../components/AcceptCard.vue'
import { useRouter} from 'vue-router'

const router = useRouter()
const { friend } = defineProps(['friend'])

const handleClick = (wx_id, remark, relation_status) => {
  remark = remark || friend.nickname
  router.push({
    name: 'connectorDetail',
    params: {
      wx_id,
      remark,
      isfromNewfriend: 'true',
      relation_status
    }
  })
}

let friend_wx_id = ref('')
let showAcceptCard = ref(false)

// 接受好友申请
const accept = (wx_id) => {
  friend_wx_id.value = wx_id
  showAcceptCard.value = true
}

const closeCard = () => {
  showAcceptCard.value = false
}
</script>

<template>
  <div class="newfriend-card" @click="handleClick(friend.wx_id, friend.remark, friend.relation_status)" v-if="friend.relation_status === 0">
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
      已添加
    </div>
  </div>
  <div class="newfriend-card" @click="handleClick(friend.wx_id, friend.remark, friend.relation_status)" v-if="friend.relation_status === 1">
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
      申请中
    </div>
  </div>
  <div class="newfriend-card" @click="handleClick(friend.wx_id, friend.remark, friend.relation_status)" v-if="friend.relation_status === 2">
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
    <div class="status btn">
      <el-button type="primary" size="small" @click.stop="accept(friend.wx_id)">
        接受
      </el-button>
    </div>
  </div>
  <AcceptCard :showCard="showAcceptCard" :wx_id="friend_wx_id" @closeCard="closeCard" />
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

  .btn {
    margin-top: 10px;
  }
}
</style>
