<script setup>
import { ref, reactive } from 'vue'
import { validateCheckCode, validatePassWord, validatePhone } from '../utils/validate'

// 表单验证
const ruleFormRef = ref()

const ruleForm = reactive({
  phone: '',
  passWord: '',
  checkCode: ''
})

const rules = reactive({
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  passWord: [{ validator: validatePassWord, trigger: 'blur' }],
  checkCode: [{ validator: validateCheckCode, trigger: 'blur' }]
})
</script>

<template>
  <div class="login-panel">
    <div class="title drag">Easy Chat</div>
    <el-form
      ref="ruleFormRef"
      style="max-width: 600px"
      :model="ruleForm"
      status-icon
      :rules="rules"
      size="large"
      label-width="auto"
      class="demo-ruleForm"
    >
      <el-form-item prop="phone">
        <el-input v-model="ruleForm.phone" autocomplete="off" placeholder="请输入手机号">
          <!-- 插入图标 -->
          <template #prefix>
            <span class="iconfont icon-email"></span>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item prop="passWord">
        <el-input
          v-model="ruleForm.passWord"
          type="password"
          show-password
          autocomplete="off"
          placeholder="请输入密码"
        >
          <template #prefix>
            <span class="iconfont icon-password"></span>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item prop="checkCode" class="check-code-box">
        <el-input
          v-model="ruleForm.checkCode"
          placeholder="请输入验证码"
          class="check-code-input"
          maxlength="4"
        >
          <template #prefix>
            <span class="iconfont icon-checkcode"></span>
          </template>
        </el-input>
        <div class="check-code" @click="setCheckCode">
          {{ checkCode }}
        </div>
      </el-form-item>
      <el-form-item size="default">
        <el-button type="primary" class="login-btn" @click="submitForm(ruleFormRef)">
          登录
        </el-button>
      </el-form-item>
      <div class="btn-link">
        <span>没有账号？</span>
      </div>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
.login-panel {
  padding: 10px;
  background-color: #fff;
  border-radius: 8px;

  .title {
    margin-bottom: 5px;
  }
}

.demo-ruleForm {
  padding: 5px;

  .login-btn {
    width: 100%;
  }

  .btn-link {
    display: flex;
    justify-content: end;

    span {
      font-size: 14px;
      color: var(--text_link);
    }
  }
}
</style>
