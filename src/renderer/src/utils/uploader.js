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
  async calculHash () {
    return new Promise((resolve, reject) => {
      // 获取当前页面的端口号
      const port = window.location.port
      console.log('port', port)
      const worker = new Worker(`http://localhost:${port}/calculHash.js`)

      worker.postMessage({
        chunkSlices: this.chunkSlices
      })

      worker.addEventListener('message', e => {
        const hash = e.data
        worker.terminate() // 计算完成后终止Worker
        resolve(hash)
      })

      worker.addEventListener('error', err => {
        worker.terminate()
        reject(err)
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
      params: {
        fileHash: this.fileHash
      }
    })
    console.log('initUpload', data)
    this.uploadId = data.uploadId
    data.uploadedChunks && (this.uploadedChunks = new Set(data.uploadedChunks))
  }

  // 上传单个分片
  async uploadChunk (chunkIndex) {
    return new Promise((reslove, reject) => {
      const formData = new FormData()
      formData.append('file', this.chunkSlices[chunkIndex], {
        filename: `chunk-${chunkIndex}`,
        knownLength: this.chunkSize
      })

      request({
        url: '/file/upload/chunk',
        method: 'post',
        params: {
          chunkIndex: chunkIndex,
          uploadId: this.uploadId
        },
        data: formData
      }).then(res => {
        console.log(`[${res.data.chunkIndex}] 已上传`)
        reslove(res.data)
      }).catch(err => {
        console.log(`${chunkIndex} 未上传`)
        reject(err)
      })
    })
  }

  // 结束上传
  async completeUpload () {
    return new Promise((reslove, reject) => {
      request({
        url: '/file/upload/complete',
        post: 'POST',
        params: {
          sender_id: this.sender_id,
          receiver_id: this.receiver_id,
          uploadId: this.uploadId,
          fileName: this.fileName,
          fileType: this.fileType
        }
      }).then(res => {
        reslove(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

  // 启动上传
  async startLoad () {
    this.sliceChunks()
    await this.initUpload()

    const maxUploadCount = 5
    let activeUploads = 0
    let currentIndex = 0

    return new Promise((resolve, reject) => {
      const uploadNext = () => {
        // 跳过已上传
        while (currentIndex < this.chunks && this.uploadedChunks.has(currentIndex)) {
          currentIndex++
        }

        // 全部完成
        if (currentIndex >= this.chunks && activeUploads <= 0) {
          this.completeUpload().then(resolve).catch(reject)
          return
        }

        if (activeUploads < maxUploadCount) {
          activeUploads++
          const upLoadIndex = currentIndex++
          this.uploadChunk(upLoadIndex).then(() => {
            activeUploads--
            uploadNext()
          }).catch(err => {
            activeUploads--
            reject(err)
          })
        }
      }
      uploadNext(currentIndex)
    })
  }
}
