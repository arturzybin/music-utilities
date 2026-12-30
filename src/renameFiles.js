const fs = require('fs')
const path = require('path')
const { TagLib } = require('taglib-wasm')
const { v4: uuidv4 } = require('uuid')

let renamedFilesCount = 0
const errors = []

main().then(() => {
  console.log(`Renamed files: ${renamedFilesCount}, errors: ${errors.length}`)
  errors.forEach((error) => console.error(error))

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
    const currentFilePath = path.resolve(directoryPath, fileName)

    try {
      if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(currentFilePath).isFile()) {
        throw new Error('is not an .mp3 file')
      }

      audioFile = await taglib.open(currentFilePath)
      if (audioFile.getFormat() !== 'MP3') {
        throw new Error('is not an .mp3 file')
      }

      const title = audioFile.getProperty('title')?.[0]?.replace(/[\/\\|:*?<>"]/g, '')
      const artists = audioFile.getProperty('artist')?.map((artist) => artist.replace(/[\/\\|:*?<>"]/g, ''))
      if (!title?.trim() || !artists?.length || artists.some((artist) => !artist.trim())) {
        throw new Error('missing title or artist')
      }

      const newFileName = `${title}___${artists.join('___')}___${uuidv4()}${path.extname(fileName)}`
      const newFilePath = path.resolve(directoryPath, newFileName)

      audioFile.dispose()
      audioFile = undefined

      fs.renameSync(currentFilePath, newFilePath)
      renamedFilesCount += 1
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    } finally {
      audioFile?.dispose()
    }
  }
}
