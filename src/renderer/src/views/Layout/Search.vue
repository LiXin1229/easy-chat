<script setup>
import { ref } from 'vue'
let searchKey = ref('')

const search = () => {

}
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
</style>
