import Mock from 'mockjs'
import { v4 as uuid } from 'uuid'

// 模拟用户数据库，存储用户的手机号和对应的密码
const users = [{
  phone: '17370109760',
  passWord: '123456',
  wxId: '_3kyuejia',
  token: ''
}]

const matchUser = (userList, target) => {
  const res = {
    isConclude: false,
    token: '',
    wxId: ''
  }
  userList.forEach(ele => {
    if (ele.phone === target.phone && ele.passWord === target.passWord) {
      res.isConclude = true
      ele.token = uuid()
      res.token = ele.token
      res.wxId = ele.wxId
    }
    return
  })
  return res
}

// 登录
Mock.mock('http://127.0.0.1:4523/m1/6160440-5852491-default/api/login/login', 'post', (options) => {
  const params = JSON.parse(options.body)
  const { isConclude, token, wxId } = matchUser(users, params)
  if (isConclude) {
    return {
      code: 200,
      message: 'success',
      data: {
        token,
        wxId
      }
    }
  } else {
    return {
      code: 400,
      message: 'fail',
      data: {
        message: '手机号或密码错误'
      }
    }
  }
})

// 注册
Mock.mock('http://127.0.0.1:4523/m1/6160440-5852491-default/api/login/register', 'post', options => {
  console.log(users)
  const { phone, passWord, wxId } = JSON.parse(options.body)
  const token = uuid()
  users.push({
    phone,
    passWord,
    wxId,
    token
  })
  return {
    success: true,
    message: '注册成功',
    token,
    wxId
  }
})

export default function setupMock() {
  // 可以添加更多的初始化逻辑
}
