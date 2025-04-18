import request from './request'
import Spark from 'spark-md5'

export default class Uploader {
  constructor (file) {
    this.file = file
    this.fileSize = file.size
    this.fileName = file.name
    this.fileHash = ''
    this.chunkSize = 5 * 1024 * 1024
    this.chunks = Math.ceil(this.fileSize / this.chunkSize)
    this.chunkSlices = []
    this.uploadId = ''
    this.uploadedChunks = new Set()
  }

  sliceChunks () {
    for (let j = 0; j < this.chunks; j++) {
      this.chunkSlices.push(this.file.slice(j * this.chunkSize, (j + 1) * this.chunkSize))
    }
  }

  async caculHash () {
    try {
      const spark = new Spark.ArrayBuffer()
      for (let chunk of this.chunkSlices) {
        const arrayBuffer = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.readAsArrayBuffer(chunk)
          reader.onload = (e) => resolve(e.target.result)
          reader.onerror = (err) => reject(err)
        })
        spark.append(arrayBuffer)
      }
      const fileHash = spark.end()
      this.fileHash = fileHash
      console.log('获取 hash: ', fileHash)
    } catch (err) {
      console.log(err)
    }
  }

  async initUpload () {
    await this.caculHash()
    const { data } = await request({
      url: '/file/upload/init',
      method: 'POST',
      params: {
        fileHash: this.fileHash
      }
    })
    // console.log(data)
    this.uploadId = data.uploadId
    this.uploadedChunks.add(data.uploadedChunks)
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

  async copleteUpload () {
    return new Promise((reslove, reject) => {
      request({
        url: '/file/upload/complete',
        post: 'POST',
        params: {
          uploadId: this.uploadId,
          fileName: this.fileName
        }
      }).then(res => {
        reslove(res)
      }).catch(err => {
        reject(err)
      })
    })
  }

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
          this.copleteUpload().then(resolve).catch(reject)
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
