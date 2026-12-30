const fs = require('fs')
const path = require('path')
const { TagLib } = require('taglib-wasm')
const sharp = require('sharp')

const croppedFiles = []
const untouchedFiles = []
const errors = []

main().then(() => {
  console.log('Done!')
  console.log('='.repeat(100))
  console.log(`Untouched files:`)
  console.log(untouchedFiles)
  console.log('='.repeat(100))
  console.log(`Errors:`)
  console.log(errors)
  console.log('='.repeat(100))
  console.log('Summary:')
  console.log(`${croppedFiles.length} file${croppedFiles.length === 1 ? '' : 's'} cropped`)
  console.log(
    `${untouchedFiles.length} file${untouchedFiles.length === 1 ? '' : 's'} left untouched as dimensions were already right`,
  )
  console.log(`${errors.length} file${errors.length === 1 ? '' : 's'} caused errors at some point during manipulations`)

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

      const sharpObject = sharp(Buffer.from(picture.data))

      await sharpObject.metadata().then((metadata) => {
        const { width, height } = metadata

        if (!width || !height) {
          throw new Error("couldn't extract image width or height")
        }

        if (width === height) {
          untouchedFiles.push(fileName)
          return
        }

        const sideLength = Math.min(width, height)

        const left = Math.floor((width - sideLength) / 2)
        const top = Math.floor((height - sideLength) / 2)

        return sharpObject
          .extract({ width: sideLength, height: sideLength, left, top })
          .toBuffer()
          .then((buffer) => {
            audioFile.setPictures([{ ...picture, data: buffer }])
            audioFile.save({ id3v2Version: 3 })
          })
          .then(() => {
            croppedFiles.push(fileName)
          })
      })
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    } finally {
      audioFile?.dispose()
    }
  }
}
