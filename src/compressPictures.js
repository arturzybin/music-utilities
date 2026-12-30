const fs = require('fs')
const path = require('path')
const NodeID3 = require('node-id3')
const sharp = require('sharp')

const compressedFiles = []
const untouchesPngFiles = []
const errors = []

main().then(() => {
  console.log('Done!')
  console.log('='.repeat(100))
  console.log(`Untouched .png files:`)
  console.log(untouchesPngFiles)
  console.log('='.repeat(100))
  console.log(`Errors:`)
  console.log(errors)
  console.log('='.repeat(100))
  console.log('Summary:')
  console.log(`${compressedFiles.length} file${compressedFiles.length === 1 ? '' : 's'} compressed`)
  console.log(
    `${untouchesPngFiles.length} file${untouchesPngFiles.length === 1 ? '' : 's'} in .png format left untouched because compression didn't reduce their size`,
  )
  console.log(`${errors.length} file${errors.length === 1 ? '' : 's'} caused errors at some point during compression`)

  if (errors.length) {
    process.exitCode = 1
  }
})

async function main() {
  const directoryPath = path.resolve(__dirname, '..', 'data')
  if (!fs.lstatSync(directoryPath).isDirectory()) {
    throw new Error('"data" is not a directory')
  }

  const fileNames = fs.readdirSync(directoryPath)

  for (const fileName of fileNames) {
    const filePath = path.resolve(directoryPath, fileName)

    try {
      if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(filePath).isFile()) {
        throw new Error('is not an .mp3 file')
      }

      const tags = NodeID3.read(filePath)

      if (!tags.image) {
        throw new Error("doesn't have an image")
      }
      if (!Buffer.isBuffer(tags.image.imageBuffer)) {
        throw new Error("the image isn't a buffer")
      }

      const { format, width, height } = await sharp(tags.image.imageBuffer).metadata()
      const shouldResize = width > 720 || height > 720

      await sharp(tags.image.imageBuffer)
        .resize(720, 720, { fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 9 })
        .toBuffer()
        .then((buffer) => {
          if (format === 'png' && !shouldResize && buffer.length >= tags.image.imageBuffer.length) {
            untouchesPngFiles.push(fileName)
            return
          }

          const result = NodeID3.update({ image: { ...tags.image, mime: 'image/png', imageBuffer: buffer } }, filePath)
          if (result !== true) {
            throw new Error(`could not update artwork: ${result}`)
          }
          compressedFiles.push(fileName)
        })
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    }
  }
}
