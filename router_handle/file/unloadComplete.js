const express = require('express')
const fs = require('fs')
const crypto = require('crypto')
const path = require('path')
const router = express.Router()

const TEMP_DIR = path.join(__dirname, 'temp')
const UPLOAD_DIR = path.join(__dirname, 'uploads')

router.post('/', async (req, res) => {
  const { uploadId, fileName } = req.query
  console.log(uploadId)

  try {
    const tempDir = path.join(TEMP_DIR, uploadId)
    const chunkDir = path.join(tempDir, 'chunks')
    
    // 验证所有分片是否已上传
    const chunks = fs.readdirSync(chunkDir)
    if (chunks.length === 0) {
      return res.errHandle('没有找到文件')
    }
    
    // 合并文件
    const finalFileName = `${uploadId}-${Date.now()}${path.extname(fileName)}`
    const finalPath = path.join(UPLOAD_DIR, finalFileName)
    
    const resultHash = await mergeChunks({
      chunkDir,
      finalPath,
      uploadId,
      tempDir,
      chunkCount: chunks.length,
      originalFileName: fileName
    })

    console.log('resultHash: ', resultHash)

    if (resultHash === uploadId) {
      res.send({
        code: 200,
        message: 'success',
        data: {
          url: `/uploads/${finalFileName}`,
          fileName: finalFileName,
          fileSize: fs.statSync(finalPath).size
        }
      })
    } else {
      res.send({
        code: 200,
        message: 'fail',
        data: {
          message: '文件上传不完整'
        }
      })
    }
    
    // 清理临时文件
    fs.rmSync(tempDir, { recursive: true })

  } catch (err) {
    console.error('合并文件失败:', err)
    res.send({
      code: 400,
      message: 'fail'
    })
  }
})

// 合并分片函数
const mergeChunks = async ({ chunkDir, finalPath, chunkCount, uploadId, tempDir }) => {
  return new Promise((resolve, reject) => {
    const writeStream = fs.createWriteStream(finalPath)
    
    // 按顺序合并分片
    let currentChunk = 0
    
    const writeNextChunk = () => {
      // if (currentChunk === 1) {
      //   currentChunk++
      //   writeNextChunk()
      // }
      const chunkPath = path.join(chunkDir, `chunk-${currentChunk}`)
      
      const readStream = fs.createReadStream(chunkPath)
      
      readStream.pipe(writeStream, { end: false })
      
      readStream.on('end', () => {
        currentChunk++
        if (currentChunk < chunkCount) {
          writeNextChunk()
        } else {
          writeStream.end()
        }
      })
      
      readStream.on('error', (err) => {
        writeStream.close()
        reject(err)
      })
    }
    
    writeNextChunk()

    writeStream.on('finish', () => {
      // 创建哈希对象
      const hash = crypto.createHash('md5')
      const stream = fs.createReadStream(finalPath)

      stream.on('data', (data) => {
        hash.update(data)
      })

      stream.on('end', () => {
        const finalHash = hash.digest('hex')
        if (finalHash !== uploadId) {
          // fs.rmSync(tempDir, { recursive: true })
          fs.rmSync(finalPath, { recursive: true })
        }
        resolve(finalHash)
      })

      stream.on('error', (error) => {
        reject(error)
      })
    })
  })
}

module.exports = router
