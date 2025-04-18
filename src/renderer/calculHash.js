importScripts('spark.min.js')

self.addEventListener('message', async e => {
  const { chunkSlices } = e.data

  const spark = new SparkMD5.ArrayBuffer()

  for (let chunk of chunkSlices) {
    const arrayBuffer = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsArrayBuffer(chunk)
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = (err) => reject(err)
    })
    spark.append(arrayBuffer)
  }
  const fileHash = spark.end()
  // console.log('worker hash: ', fileHash)

  self.postMessage(fileHash)
})
