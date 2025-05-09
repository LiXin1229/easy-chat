<script setup>
import { pinyin } from 'pinyin-pro'
import Search from '../Layout/Search.vue'
import { reactive, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'

const router = useRouter()
const connectorsStore = useConnectors()

// 选中的联系人
const selectedConnector = ref()

const handleUnClick = (path) => {
  selectedConnector.value = path
  router.push({
    name: path
  })
}

const handleCoClick = (connector) => {
  selectedConnector.value = connector.wx_id
  // 跳转到联系人详情页
  router.push({
    name: 'connectorDetail',
    params: {
      wx_id: connector.wx_id,
      remark: connector.remark || connector.nickname,
      isfromNewfriend: false,
      relation_status: connector.relation_status
    }
  })
}

// 所有联系人
const { oldFriends } = storeToRefs(connectorsStore)

// 按拼音处理联系人
const pinyinConnectorsList = reactive([])

watch(() => oldFriends, () => {
  // console.log('connectorsList.value', connectorsList.value)
  const pinyinList = []

  oldFriends.value.forEach(ele => {
    const uname = ele.remark || ele.nickname
    const firstWord = pinyin(uname.charAt(0), {
      pattern: 'first',  // 只要首字母
      toneType: 'none',  // 不带声调
      type: 'string'      // 返回数组格式
    }).toUpperCase()
    ele.firstWord = firstWord
    pinyinList.indexOf(firstWord) === -1 && pinyinList.push(firstWord) // 将不重复的首字母添加到首字母集

    const namePinyin = pinyin(ele.nickname, {
      toneType: 'none',
      type: 'string'
    })
    ele.pinyin = namePinyin
  })

  pinyinList.sort((a, b) => a - b) // 排序

  pinyinList.forEach(firstWord => {
    const list = oldFriends.value.filter(p => p.firstWord === firstWord)
    pinyinConnectorsList.push({
      firstWord,
      list
    })
  })
  // console.log(pinyinConnectorsList.value)
}, { immediate: true })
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
      <div :class="['demo-item', selectedConnector === 'newfriends' && 'selected']" @click="handleUnClick('newfriends')">
        <div class="profile">
          <img src="../../assets/img/头像1.jpg" alt="">
        </div>
        <div class="item-name">
          新的朋友
        </div>
      </div>
      <div class="font-title">公众号</div>
      <div :class="['demo-item', selectedConnector === 'newfriends' && 'officialAccount']" @click="handleUnClick('officialAccount')">
        <div class="profile">
          <img src="../../assets/img/头像1.jpg" alt="">
        </div>
        <div class="item-name">
          公众号
        </div>
      </div>
      <div v-for="pinyinList in pinyinConnectorsList" :key="pinyinList.firstWord">
        <div class="font-title">
          {{ pinyinList.firstWord }}
        </div>
        <div :class="['demo-item', selectedConnector === connector.wx_id && 'selected']"
          v-for="connector in pinyinList.list"
          :key="connector.id"
          @click="handleCoClick(connector)">
          <div class="profile">
            <img :src="connector.avatar_url" alt="">
          </div>
          <div class="item-name">
            {{ connector.remark || connector.nickname }}
          </div>
        </div>
      </div>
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
    cursor: default;

    &:hover:not(.selected) {
      background-color: rgb(220, 218, 217);
    }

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

  .selected {
    background-color: rgb(198, 197, 196);
  }
}
</style>
