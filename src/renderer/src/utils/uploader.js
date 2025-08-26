import request from './request'

export default class Uploader {
  constructor (file, sender_id, receiver_id) {
    this.sender_id = sender_id
    this.receiver_id = receiver_id
    this.file = file
    this.fileSize = file.size
    this.fileName = file.name
    this.fileType = file.type
    this.fileHash = ''
    this.chunkSize = 5 * 1024 * 1024
    this.chunks = Math.ceil(this.fileSize / this.chunkSize)
    this.chunkSlices = []
    this.uploadId = ''
    this.uploadedChunks = null
  }

  // 切片
  sliceChunks () {
    this.chunkSlices = Array.from({ length: this.chunks }, (_, i) =>
      this.file.slice(i * this.chunkSize, (i + 1) * this.chunkSize)
    )
  }

  // 计算哈希
  async calculHash (index = 0) {
    return await new Promise((resolve, reject) => {
      const port = window.location.port
      const worker = new Worker(`http://localhost:${port}/calculHash.js`)

      worker.postMessage('start')

      worker.addEventListener('message', ({ data }) => {
        if (data === 'next') {
          index < this.chunks ? worker.postMessage(this.chunkSlices[index++]) : worker.postMessage('finish')
          return
        }
        worker.terminate()
        resolve(data)
      })

      worker.addEventListener('messageerror', (err) => {
        worker.terminate()
        reject(new Error(`消息传递失败: ${err.message}`))
      })
      worker.addEventListener('error', (err) => {
        worker.terminate()
        reject(new Error(`Worker错误: ${err.message}`))
      })
    })
  }

  // 初始化
  async initUpload () {
    const hash = await this.calculHash()
    // console.log('hash: ', hash)
    this.fileHash = hash

    if (!this.fileHash) {
      throw new Error('缺少 hash')
    }
    const { data } = await request({
      url: '/file/upload/init',
      method: 'POST',
      data: {
        fileHash: this.fileHash
      }
    })
    // console.log('initUpload', data)
    this.uploadId = data.uploadId
    this.uploadedChunks = new Set(data.uploadedChunks)
  }

  // 上传单个分片
  async uploadChunk (chunk, chunkIndex) {
    const formData = new FormData()
    formData.append('file', chunk, {
      fileName: `chunk-${chunkIndex}`,
      knownLength: this.chunks
    })

    return request({
      url: '/file/upload/chunk',
      method: 'post',
      params: {
        chunkIndex: chunkIndex,
        uploadId: this.uploadId
      },
      data: formData
    })
  }

  // 结束上传
  async completeUpload () {
    return await request({
      url: '/file/upload/complete',
      method: 'POST',
      data: {
        sender_id: this.sender_id,
        receiver_id: this.receiver_id,
        uploadId: this.uploadId,
        fileName: this.fileName,
        fileType: this.fileType
      }
    })
  }

  // 启动上传
  async startLoad () {
    this.sliceChunks()
    await this.initUpload()

    const maxCount = 5
    let activeUploads = 0
    let currentIndex = 0
    const failedChunks = []

    return new Promise((resolve, reject) => {
      const nextChunk = async () => {
        // 跳过已上传的分片
        while (currentIndex < this.chunks && this.uploadedChunks.has(currentIndex)) {
          currentIndex++
        }

        // 全部完成（没有未上传的分片，且所有活跃上传都已结束）
        if (currentIndex >= this.chunks && activeUploads === 0) {
          if (failedChunks.length === 0) {
            // 合并分片
            const data = await this.completeUpload()
            if (data.message === 'success') {
              resolve({ success: true, failedChunks: [] })
            } else {
              reject({ success: false, failedChunks })
            }
          } else {
            reject({ success: false, failedChunks })
          }
          return
        }

        // 并发池未满，继续添加上传任务
        if (activeUploads < maxCount && currentIndex < this.chunks) {
          const currentChunkIndex = currentIndex // 保存当前分片索引
          const chunk = this.chunkSlices[currentChunkIndex]

          activeUploads++
          currentIndex++ // 移至下一个分片（无论当前是否成功，都尝试下一个）

          this.uploadChunk(chunk, currentChunkIndex)
            .then((response) => {
              console.log(response)
              if (response?.message !== 'success') {
                failedChunks.push(currentChunkIndex)
              }
            })
            .catch((error) => {
              console.error(`分片 ${currentChunkIndex} 上传失败:`, error.message)
              failedChunks.push(currentChunkIndex)
            })
            .finally(() => {
              activeUploads--
              nextChunk() // 无论成功失败，都继续处理下一个
            })

          // 继续填充并发池（可能还有剩余容量）
          nextChunk()
        }
      }

      nextChunk()
    })
  }
}
