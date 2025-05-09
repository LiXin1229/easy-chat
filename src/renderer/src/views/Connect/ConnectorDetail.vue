<script setup>
import { useRoute, useRouter } from 'vue-router'
import { getConnectorDetailAPI } from '../../api/connect'
import TopTools from '../Layout/TopTools.vue'
import { ref, watch } from 'vue'
const route = useRoute()
const router = useRouter()

let isfromNewfriend = ref(false)

// 联系人详情
const detail = ref({})

const getConnectorDetail = async (wx_id) => {
  const { data } = await getConnectorDetailAPI(wx_id)
  detail.value = data.detail
  // console.log(detail.value)
}

watch(() => [route.params.wx_id, route.params.isfromNewfriend, route.params.relation_status], ([newId, isNew, sta]) => {
  // console.log(newId)
  getConnectorDetail(newId)
  isfromNewfriend.value = isNew
}, { immediate: true })
</script>

<template>
  <div class="connect">
    <div class="top drag">
      <TopTools>
        <div class="back-arrow no-drag" @click="router.go(-1)" v-if="isfromNewfriend === 'true'">
          <font-awesome-icon :icon="['fas', 'arrow-left']" class="icon" />
        </div>
      </TopTools>
    </div>
    <div class="content">
      <div class="head demo">
        <div class="profile">
          <img :src="detail.avatar_url" alt="">
        </div>
        <div class="baseInfo">
          <div class="uname">
            {{ route.params.remark }}
          </div>
          <div class="nickname">
            昵称： {{ detail.nickname }}
          </div>
          <div class="wx_id">
            微信号： {{ detail.wx_id }}
          </div>
        </div>
        <div class="more">
          <font-awesome-icon :icon="['fas', 'ellipsis']" style="color: rgb(158, 158, 158)" />
        </div>
      </div>
      <div class="remark demo flex">
        <div class="little-title">备注</div>
        <div>{{ route.params.remark }}</div>
      </div>
      <div class="other demo">
        <div class="signature flex" v-if="detail.signature">
          <div class="little-title">个性签名</div>
          <div>{{ detail.signature }}</div>
        </div>
        <div class="source flex">
          <div class="little-title">来源</div>
          <div>通过扫一扫添加</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.connect {
  position: relative;
  height: 100vh;
  width: calc(100vw - 55px - 220px);
  background-color: rgb(245, 245, 245);

  div {
    cursor: default;
  }

  .top {
    position: relative;
    height: 60px;

    .back-arrow {
      position: absolute;
      left: 20px;
      top: 20px;
      cursor: pointer;

      .icon {
        font-size: 17px;
      }
    }
  }

  .content {
    position: absolute;
    left: 50%;
    top: 100px;
    transform: translateX(-50%);
    width: 360px;
    // height: 400px;

    .demo {
      padding: 20px 0;
      border-bottom: 1px solid #dddd;
    }

    .head {
      position: relative;
      display: flex;
      justify-content: left;

      .profile {
        width: 60px;
        height: 60px;

        img {
          width: 100%;
          height: 100%;
        }
      }

      .baseInfo {
        font-size: 12px;
        color: var(--text1);
        margin-left: 16px;

        .uname {
          font-size: 16px;
          color: #111;
        }
      }

      .more {
        position: absolute;
        right: 0;
        width: 16px;
        height: 16px;
        text-align: center;
        line-height: 14px;
        border-radius: 3px;

        &:hover {
          background-color: rgb(220, 218, 217);
        }
      }
    }

    .flex {
      display: flex;
      justify-content: left;
    }

    .little-title {
      width: 76px;
      color: var(--text1);
      line-height: 24px;
    }
  }
}
</style>
