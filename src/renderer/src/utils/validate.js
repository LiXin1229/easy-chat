let passWord = ''

export const validatePhone = (rule, value, callback) => {
  if (value === '') {
    callback(new Error('请输入手机号'))
  } else {
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(value)) {
      callback(new Error('请输入正确手机号'))
    }
    callback()
  }
}

export const validatePassWord = (rule, value, callback) => {
  if (!value) {
    callback(new Error('请输入密码'))
  } else {
    if (value.length < 6) {
      callback(new Error('密码长度不能少于 6 位'))
    }
    passWord = value
    callback()
  }
}

export const validateCheckCode = (rule, value, callback) => {
  if (!value) {
    return callback(new Error('请输入验证码'))
  } else {
    const codeRegex = /^[a-zA-Z0-9]{4}$/
    if (!codeRegex.test(value)) {
      callback(new Error('请输入正确验证码'))
    }
    callback()
  }
}

export const validateWxId = (rule, value, callback) => {
  if (!value) {
    return callback(new Error('请输入微信号'))
  } else {
    if (!/[a-zA-Z_]/.test(value)) {
      callback(new Error('微信号必须以字母或下划线开头'))
    }
    // 检查是否只包含字母、数字、下划线、中划线
    if (!/^[a-zA-Z0-9_-]+$/.test(value)) {
      return callback(new Error('微信号只能使用字母、数字、下划线、中划线'))
    }
    if (value.length < 6 || value.length > 20) {
      return callback(new Error('微信号长度为 6~20 个字符'))
    }
    callback()
  }
}

export const validatePassWord2 = (rule, value, callback) => {
  if (!value) {
    return callback(new Error('请再次输入密码'))
  } else {
    if (value.length < 6) {
      callback(new Error('密码长度不能少于 6 位'))
    }
    if (value !== passWord) {
      callback(new Error('密码不一致'))
    }
    callback()
  }
}
