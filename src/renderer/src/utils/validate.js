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
