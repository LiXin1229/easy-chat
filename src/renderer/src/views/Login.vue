<script setup>
// import { md5 } from 'js-md5'
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { loginAPI, registerAPI } from '../api/login'
import { validateCheckCode, validatePassWord, validatePhone, validateWxId, validatePassWord2 } from '../utils/validate'
import { useUser } from '../stores/user'
import { useConnectors } from '../stores/connect'

const router = useRouter()
const userStore = useUser()
const connectorsStore = useConnectors()

// 判断是否为登录状态
let isLogin = ref(true)

const changeType = () => {
  ruleFormRef.value.resetFields()
  const config = {
    screenHeight: isLogin.value ? 431 : 310
  }
  isLogin.value = !isLogin.value
  window.api.changeLoginType(config)
}

// 表单验证
const ruleFormRef = ref()

const ruleForm = reactive({
  phone: '17370109760',
  passWord: '123456',
  checkCode: '1234',
  wxId: '',
  passWord2: ''
})

const rules = reactive({
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  passWord: [{ validator: validatePassWord, trigger: 'blur' }],
  checkCode: [{ validator: validateCheckCode, trigger: 'blur' }],
  wxId: [{ validator: validateWxId, trigger: 'blur' }],
  passWord2: [{ validator: validatePassWord2, trigger: 'blur' }]
})

// 登录逻辑
const submitForm = (formEl, isLogin) => {
  if (isLogin) {
    formEl.validate(async (valid) => {
      if (!valid) return
      let params = {
        phone: ruleForm.phone,
        password: ruleForm.passWord
      }
      const res = await loginAPI(params)
      // console.log(res)
      if (res.message === 'success') {
        toLogin(res.data)
      }
    })
  } else {
    formEl.validate(async (valid) => {
      if (!valid) return
      let params = {
        phone: ruleForm.phone,
        password: ruleForm.passWord,
        wx_id: ruleForm.wxId
      }
      const res = await registerAPI(params)
      console.log(res)
      if (res.message === 'success') {
        toLogin(res.data)
      }
    })
  }
}

// 跳转前的操作
const toLogin = async (data) => {
  console.log('useInfo', data)
  userStore.setUserInfo(data)

  const config = {
    screenHeight: 640,
    screenWidth: 800,
    token: data.token,
    user_id: data.wx_id,
    avatar_url: data.avatar_url,
    nickname: data.nickname
  }
  window.api.openLayout(config)

  await connectorsStore.loadAllConnectors()
  router.replace('/layout')
}
</script>

<template>
  <div class="login-panel">
    <div class="title drag">微信</div>
    <el-form
      ref="ruleFormRef"
      style="max-width: 600px"
      :model="ruleForm"
      status-icon
      :rules="rules"
      size="large"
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
      <el-form-item v-if="!isLogin" prop="wxId">
        <el-input v-model="ruleForm.wxId" autocomplete="off" placeholder="设置微信号">
          <template #prefix>
            <span class="iconfont icon-user-nick"></span>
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
      <el-form-item v-if="!isLogin" prop="passWord2">
        <el-input
          v-model="ruleForm.passWord2"
          type="password"
          show-password
          autocomplete="off"
          placeholder="请再次输入密码"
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
      </el-form-item>
      <el-form-item size="default">
        <el-button type="primary" class="login-btn" @click="submitForm(ruleFormRef, isLogin)">
          {{ isLogin ? '登录' : '注册' }}
        </el-button>
      </el-form-item>
      <div class="btn-link">
        <span @click="changeType">
          {{ isLogin ? '没有账号？' : '已有账号' }}
        </span>
      </div>
    </el-form>
  </div>
</template>

<style scoped lang="scss">
.login-panel {
  padding: 10px;
  background-color: #fff;
  border-radius: 3px;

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
      cursor: pointer;
    }
  }
}
</style>
