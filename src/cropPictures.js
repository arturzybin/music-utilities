const fs = require('fs')
const path = require('path')
const NodeID3 = require('node-id3')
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

      const sharpObject = sharp(tags.image.imageBuffer)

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
            const result = NodeID3.update({ image: { ...tags.image, imageBuffer: buffer } }, filePath)
            if (result !== true) {
              throw new Error(`could not update artwork (${result})`)
            }
          })
          .then(() => {
            croppedFiles.push(fileName)
          })
      })
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    }
  }
}
