<script setup>
import { onMounted, reactive, ref } from 'vue'
import { searchAPI } from '../../api/search'
import { pinyin } from 'pinyin-pro'
import { useConnectors } from '../../stores/connect'
import { useUser } from '../../stores/user'
import ApplicationCard from '../../components/ApplicationCard.vue'

const connectorsStore = useConnectors()
const userStore = useUser()

let searchKey = ref('')
let showSearchList = ref(false)
const searchListRef = ref(null)

const openSearchList = () => {
  showSearchList.value = true
}

const results = reactive([])

const search = async () => {
  // 在联系人中搜素
  searchInConnectors()
}

const targetList = []

const searchInConnectors = () => {
  const key_lenght = searchKey.value.length
  if (key_lenght <= 0) {
    results.length = 0
    return
  }
  results.length = 0

  const pattern = new RegExp(searchKey.value, 'g')
  const pinyin_pattern = new RegExp(`^${searchKey.value}`, 'i')

  targetList.forEach(connector => {
    let indexArr = getMatchIndexs(connector.remark, pattern)
    // console.log('indexArr', indexArr)
    if (indexArr.length > 0) {
      if (results.some(ele => ele.wx_id === connector.wx_id)) {
        return
      }
      if (connector.remark === null) return

      const newRemark = addNormalStyle(connector.remark, pattern)
      results.push({
        ...connector,
        remark: newRemark,
        type: 'remark'
      })
    } else {
      indexArr = getPinYinIndexs(connector.pinyin_remark, pinyin_pattern)
      // console.log('pinyinindexArr', indexArr)
      if (indexArr.length > 0) {
        if (results.some(ele => ele.wx_id === connector.wx_id)) {
          return
        }
        const newRemark = addPinyinStyle(connector.remark, indexArr)
        results.push({
          ...connector,
          remark: newRemark,
          type: 'remark'
        })
      }
    }

    indexArr = getMatchIndexs(connector.nickname, pattern)
    // console.log('indexArr', indexArr)
    if (indexArr.length > 0) {
      if (results.some(ele => ele.wx_id === connector.wx_id)) {
        return
      }

      const newNickname = addNormalStyle(connector.nickname, pattern)
      results.push({
        ...connector,
        nickname: newNickname,
        type: 'nickname'
      })
    } else {
      indexArr = getPinYinIndexs(connector.pinyin_nickname, pinyin_pattern)
      // console.log('pinyinindexArr', indexArr)
      if (indexArr.length > 0) {
        if (results.some(ele => ele.wx_id === connector.wx_id)) {
          return
        }
        const newNickname = addPinyinStyle(connector.nickname, indexArr)
        results.push({
          ...connector,
          nickname: newNickname,
          type: 'nickname'
        })
      }
    }

    indexArr = getMatchIndexs(connector.wx_id, pattern)
    if (indexArr.length > 0) {
      if (results.some(ele => ele.wx_id === connector.wx_id)) {
        return
      }

      const newWx_id = addNormalStyle(connector.wx_id, pattern)
      results.push({
        ...connector,
        wx_id: newWx_id,
        type: 'wx_id'
      })
    }
  })
}

const getMatchIndexs = (str, regex) => {
  const indices = []
  let result
  while ((result = regex.exec(str)) !== null) {
    indices.push(result.index)
    // 避免无限循环，当正则表达式带有 'g' 标志时，需要手动设置 lastIndex
    if (regex.global) {
      regex.lastIndex = result.index + 1
    }
  }
  return indices
}

// const getFirstMatchIndex = (str, regex) => {
//   const result = regex.exec(str);
//   return result ? result.index : -1
// }

const getPinYinIndexs = (pinyin_arr, regex) => {
  const indices = []
  for (let i = 0; i < pinyin_arr.length; i++) {
    if (regex.test(pinyin_arr[i])) {
      indices.push(i)
    }
    // console.log(i, pinyin_arr[i])
  }
  return indices
}

const inserted_front = '<span style="color: var(--green);">'
const inserted_back = '</span>'

const addNormalStyle = (str, pattern) => {
  return str.replace(pattern, inserted_front + searchKey.value + inserted_back)
}

const addPinyinStyle = (str, indexArr) => {
  let newStr = ''
  for (let i = 0; i < indexArr.length; i++) {
    const front = i !== 0 ? '' : str.slice(0, indexArr[i])
    const mid = str[indexArr[i]]
    const back = str.slice(indexArr[i] + 1, indexArr[i + 1])
    newStr += front + inserted_front + mid + inserted_back + back
    indexArr[i]++
  }
  return newStr
}

const searchByIdRef = ref(null)
let openMinCard = ref(false)
let targetUser = reactive({})

// 通过电话查找
const searchById = async () => {
  if (targetList.some(ele => ele.phone === searchKey.value || userStore.userInfo.phone === searchKey.value)) {
    // 跳转到聊天窗口
    return
  }

  const { data } = await searchAPI(searchKey.value)
  Object.assign(targetUser, data)
  openMinCard.value = true
  // console.log(data)
}

let showApplicationCard = ref(false)

const showCard = () => {
  showApplicationCard.value = true
}

const closeCard = () => {
  showApplicationCard.value = false
}

const initTargetList = () => {
  const pinyin_config = {
    toneType: 'none'
  }

  connectorsStore.connectorsList.forEach(connector => {
    targetList.push({
      wx_id: connector.wx_id,
      remark: connector.remark,
      nickname: connector.nickname,
      pinyin_remark: (pinyin(connector.remark || '', pinyin_config)).split(' '),
      pinyin_nickname: (pinyin(connector.nickname, pinyin_config)).split(' '),
      avatar_url: connector.avatar_url,
      phone: connector.phone
    })
  })
}

const closeSearchList = (e) => {
  (e.target == searchListRef.value || e.target == searchByIdRef.value) || (showSearchList.value = false);
  searchKey.value = ''
}

onMounted(() => {
  initTargetList()
})
</script>

<template>
  <div class="search drag">
    <div class="search-box no-drag">
      <el-row>
        <el-col :span="20">
          <el-input
            clearable
            class="search-input"
            size="small"
            placeholder="搜索"
            v-model="searchKey"
            v-click-outside="closeSearchList"
            @click="openSearchList"
            @keyup="search"
          >
            <template #prefix>
              <font-awesome-icon :icon="['fas', 'magnifying-glass']" style="color: var(--text2);" />
            </template>
          </el-input>
        </el-col>
        <el-col :span="4">
          <div class="plus">
            <font-awesome-icon :icon="['fas', 'plus']" />
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
  <div v-show="showSearchList" class="search-list" ref="searchListRef">
    <div class="connectors" v-if="results.length > 0">
      <div class="title">联系人</div>
      <div class="connector-list" v-for="connector in results" :key="connector.wx_id">
        <div class="connector-item" v-if="connector.type === 'remark'">
          <div class="profile">
            <img :src="connector.avatar_url" alt="">
          </div>
          <div class="detail single-line">
            <div class="remark" v-html="connector.remark"></div>
          </div>
        </div>
        <div class="connector-item" v-if="connector.type === 'nickname'">
          <div class="profile">
            <img :src="connector.avatar_url" alt="">
          </div>
          <div class="detail">
            <div class="remark" v-if="connector.remark">
              {{ connector.remark }}
            </div>
            <div class="nickname" v-html="'昵称: ' + connector.nickname" v-if="connector.remark"></div>
            <div class="remark" v-html="connector.nickname" v-else></div>
          </div>
        </div>
        <div class="connector-item" v-if="connector.type === 'wx_id'">
          <div class="profile">
            <img :src="connector.avatar_url" alt="">
          </div>
          <div class="detail">
            <div class="remark" v-if="connector.remark">
              {{ connector.remark }}
            </div>
            <div class="remark" v-else>
              {{ connector.nickname }}
            </div>
            <div class="nickname" v-html="'微信号: ' + connector.wx_id"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="search-wx_id" v-if="searchKey" @click.stop="searchById" ref="searchByIdRef">
      <div class="profile">
        <img src="../../assets/img/searchById.png" alt="">
      </div>
      <div class="detail">
        网络查找手机号
      </div>
      <el-icon class="icon"><ArrowRightBold /></el-icon>
      <div class="min-card" v-if="openMinCard">
        <div class="top">
          <div class="profile">
            <img :src="targetUser.avatar_url" alt="">
          </div>
          <div class="nickname">
            {{ targetUser.nickname }}
          </div>
        </div>
        <div class="bottom">
          <el-button type="primary" @click="showCard">添加到通讯录</el-button>
        </div>
      </div>
    </div>

    <!-- <ApplicationCard :showCard="showApplicationCard" :wx_id="targetUser.wx_id" :nickname="targetUser.nickname" @closeCard="closeCard" /> -->
  </div>
  <ApplicationCard :showCard="showApplicationCard" :wx_id="targetUser.wx_id" :nickname="targetUser.nickname" @closeCard="closeCard" />
</template>

<style scoped lang="scss">
.search {
  height: 60px;
  background-color: rgb(247, 247, 247);
  padding-top: 15px;

  :deep(.search-box) {
    padding: 12px;

    .search-input {
      width: 100%;
    }

    .el-input__wrapper {
      background-color: rgb(226, 226, 226);
    }
  }

  .plus {
    width: 25px;
    height: 25px;
    line-height: 25px;
    border-radius: 3px;
    background-color: rgb(226, 226, 226);
    text-align: center;
    margin-left: 10px;
  }
}

.search-list {
  position: absolute;
  width: 220px;
  height: calc(100vh - 60px);
  background-color: rgb(234, 234, 234);
  z-index: 10;
  border-top: 1px solid #dddd;

  .connectors {
    .title {
      color: var(--text1);
      font-size: 12px;
      height: 24px;
      line-height: 24px;
      padding-left: 10px;
      background-color: rgb(247, 247, 247);
      cursor: default;
    }

    .connector-item {
      display: flex;
      justify-content: left;
      height: 60px;
      padding: 10px;
      background-color: rgb(247, 247, 247);
      cursor: default;

      .profile {
        width: 40px;
        height: 40px;
        margin-right: 10px;

        img {
          width: 100%;
        }
      }

      .detail {
        color: #222;

        .nickname {
          font-size: 12px;
        }
      }

      .single-line {
        line-height: 40px;
      }

      &:hover {
        background-color: #ededed;
      }
    }
  }

  .search-wx_id {
    position: relative;
    display: flex;
    justify-content: left;
    height: 60px;
    padding: 12px;
    margin: 10px 0;
    background-color: rgb(247, 247, 247);
    cursor: default;

    .profile {
      width: 36px;
      height: 36px;
      margin-right: 10px;
      border-radius: 5px;

      img {
        width: 100%;
        border-radius: 5px;
      }
    }

    .detail {
      color: #222;
      line-height: 36px;
    }

    .icon {
      position: absolute;
      right: 5px;
      top: 50%;
      transform: translateY(-50%);
      color: #a9a7a7;
    }

    &:hover {
      background-color: #ededed;
    }

    .min-card {
      position: absolute;
      top: 0;
      right: -244px;
      width: 240px;
      height: 170px;
      padding: 20px;
      background-color: #fff;
      box-shadow: 0 0 10px 1px #cccc;

      .top {
        display: flex;
        justify-content: left;
        height: 100px;

        .profile {
          width: 60px;
          height: 60px;
          margin-right: 15px;
          border-radius: 8px;

          img {
            width: 100%;
            border-radius: 5px;
          }
        }

        .nickname {
          font-size: 16px;
          color: #222;
        }
      }

      .bottom {
        text-align: center;
      }
    }
  }
}
</style>
