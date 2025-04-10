## 登录与注册

#### 使用 JWT

```
npm i jsonwebtoken
npm i express-jwt

const jwt = require('jsonwebtoken')
const { expressjwt } = require('express-jwt')

// 解析 token 的中间件 (以 /login 开头的不需要检验 token)
const secretKey = 'isomer 1229 ^.^'
router.use(expressjwt({ secret: secretKey, algorithms: ['HS256'] }).unless({ path: [/^\/api\//] }))

// 生成 token
const secretKey = 'isomer 1229 ^.^'
const token = jwt.sign({ phone: phone }, secretKey, {
    expiresIn: '1d' // 有效期 1d
})
```





































