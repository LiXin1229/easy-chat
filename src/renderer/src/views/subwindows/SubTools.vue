<script setup>
const { channel } = defineProps({
  channel: String
})

const handleClick = (type) => {
  switch (type) {
    case 'close':
      window.subAPI.closeSubWindow(channel)
      break;
    case 'minimize':
      window.subAPI.minimizeSubWindow(channel)
      break;
  }
}
</script>

<template>
  <div class="sub-tools">
    <div>
      <slot></slot>
    </div>
    <div class="tools">
      <ul class="no-drag">
        <li class="minimize-window" title="最小化" @click="handleClick('minimize')">
          <div>
            <span class="iconfont icon-min"></span>
          </div>
        </li>
        <li class="close-window" title="关闭" @click="handleClick('close')">
          <div>
            <span class="iconfont icon-close"></span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped lang="scss">
.sub-tools {
  display: flex;
  justify-content: space-between;
  height: 32px;

  .tools {
    display: flex;
    justify-content: right;

    ul {
      display: flex;
      justify-content: left;

      li {
        width: 32px;
        height: 32px;
        text-align: center;
        line-height: 32px;

        &:hover {
          background-color: rgb(226, 226, 226);
        }

        div:not(.no-scale) {
          transform: scale(0.7);
        }

        .no-scale {
          transform: scale(0.85);
        }

        span {
          color: rgb(73, 73, 73);
        }
      }

      .close-window:hover {
        background-color: rgb(251, 115, 115);

        .icon-close {
          color: #fff;
        }
      }
    }
  }
}
</style>
