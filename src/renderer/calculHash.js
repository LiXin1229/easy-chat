importScripts('spark.min.js')

const spark = new SparkMD5.ArrayBuffer()

self.addEventListener('message', async ({ data }) => {
  try {
    if (data === 'start') {
      self.postMessage('next')
      return
    }
    if (data === 'finish') {
      self.postMessage(spark.end())
      return
    }

    if (!(data instanceof Blob)) {
      throw new Error('Worker 收到非 Blob 数据')
    }

    const buf = await data.arrayBuffer() // 比 FileReader 简洁
    spark.append(buf)
    self.postMessage('next')
  } catch (error) {
    throw new Error(`Worker内部错误${error}`)
  }
})
