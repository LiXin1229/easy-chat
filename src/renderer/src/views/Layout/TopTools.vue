<script setup>

</script>

<template>
  <div class="top-tools">
    <div class="tools">
      <ul>
        <li class="topup-window">
          <div class="no-scale">
            <span class="iconfont icon-top"></span>
          </div>
        </li>
        <li class="minimize-window">
          <div>
            <span class="iconfont icon-min"></span>
          </div>
        </li>
        <li class="maximize-window">
          <div>
            <span class="iconfont icon-max"></span>
          </div>
        </li>
        <li class="close-window">
          <div>
            <span class="iconfont icon-close"></span>
          </div>
        </li>
      </ul>
    </div>
    <slot></slot>
  </div>
</template>

<style scoped lang="scss">
.top-tools {

  .tools {
    display: flex;
    justify-content: right;

    ul {
      display: flex;
      justify-content: left;

      li {
        width: 32px;
        height: 25px;
        text-align: center;
        line-height: 25px;

        div:not(.no-scale) {
          transform: scale(0.7);
        }

        .no-scale {
          transform: scale(0.85);
        }

        &:hover {
          background-color: rgb(226, 226, 226);
          color: red;
        }
      }
    }
  }
}
</style>
