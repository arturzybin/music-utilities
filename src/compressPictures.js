const fs = require('fs')
const path = require('path')
const { TagLib } = require('taglib-wasm')
const sharp = require('sharp')

const compressedFiles = []
const correctedMimeTypeFiles = []
const untouchesPngFiles = []
const errors = []

main().then(() => {
  console.log('Done!')
  console.log('='.repeat(100))
  console.log(`Untouched .png files:`)
  console.log(untouchesPngFiles)
  console.log('='.repeat(100))
  console.log(`Corrected MIME types without replacing artwork:`)
  console.log(correctedMimeTypeFiles)
  console.log('='.repeat(100))
  console.log(`Errors:`)
  console.log(errors)
  console.log('='.repeat(100))
  console.log('Summary:')
  console.log(`${compressedFiles.length} file${compressedFiles.length === 1 ? '' : 's'} compressed`)
  console.log(
    `${correctedMimeTypeFiles.length} file${correctedMimeTypeFiles.length === 1 ? '' : 's'} with corrected MIME types and unchanged artwork`,
  )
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

  const taglib = await TagLib.initialize()
  const fileNames = fs.readdirSync(directoryPath)

  for (const fileName of fileNames) {
    let audioFile
    const filePath = path.resolve(directoryPath, fileName)

    try {
      if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(filePath).isFile()) {
        throw new Error('is not an .mp3 file')
      }

      audioFile = await taglib.open(filePath, { partial: false })
      if (audioFile.getFormat() !== 'MP3') {
        throw new Error('is not an .mp3 file')
      }

      const picture = audioFile.getPictures()[0]

      if (!picture) {
        throw new Error("doesn't have an image")
      }
      if (!(picture.data instanceof Uint8Array)) {
        throw new Error("the image isn't a buffer")
      }

      const imageBuffer = Buffer.from(picture.data)
      const { format, width, height } = await sharp(imageBuffer).metadata()
      const shouldResize = width > 720 || height > 720

      await sharp(imageBuffer)
        .resize(720, 720, { fit: 'inside', withoutEnlargement: true })
        .png({ compressionLevel: 9 })
        .toBuffer()
        .then((buffer) => {
          if (format === 'png' && !shouldResize && buffer.length >= imageBuffer.length) {
            if (picture.mimeType !== 'image/png') {
              audioFile.setPictures([{ ...picture, mimeType: 'image/png' }])
              audioFile.save({ id3v2Version: 3 })
              correctedMimeTypeFiles.push(fileName)
            } else {
              untouchesPngFiles.push(fileName)
            }
            return
          }

          audioFile.setPictures([{ ...picture, mimeType: 'image/png', data: buffer }])
          audioFile.save({ id3v2Version: 3 })
          compressedFiles.push(fileName)
        })
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    } finally {
      audioFile?.dispose()
    }
  }
}
