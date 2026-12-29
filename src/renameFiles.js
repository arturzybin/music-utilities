const fs = require('fs')
const path = require('path')
const NodeID3 = require('node-id3')
const { v4: uuidv4 } = require('uuid')

const directoryPath = path.resolve(__dirname, '..', 'data')

if (!fs.lstatSync(directoryPath).isDirectory()) {
  throw new Error('"data" is not a directory')
}

let renamedFilesCount = 0
const errors = []

fs.readdirSync(directoryPath).forEach((fileName) => {
  const currentFilePath = path.resolve(directoryPath, fileName)

  try {
    if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(currentFilePath).isFile()) {
      throw new Error('is not an .mp3 file')
    }

    const tags = NodeID3.read(currentFilePath)
    const title = tags.title?.replace(/[\/\\|:*?<>"]/g, '')
    const artist = tags.artist?.replace(/[\/\\|:*?<>"]/g, '')
    if (!title?.trim() || !artist?.trim()) {
      throw new Error('missing title or artist')
    }

    const newFileName = `${title}___${artist}___${uuidv4()}${path.extname(fileName)}`
    const newFilePath = path.resolve(directoryPath, newFileName)

    fs.renameSync(currentFilePath, newFilePath)
    renamedFilesCount += 1
  } catch (error) {
    errors.push(`"${fileName}": ${error.message}`)
  }
})

console.log(`Renamed files: ${renamedFilesCount}, errors: ${errors.length}`)
errors.forEach((error) => console.error(error))

if (errors.length) {
  process.exitCode = 1
}
