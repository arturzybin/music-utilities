const fs = require('fs')
const path = require('path')
const NodeID3 = require('node-id3')

const directoryPath = path.resolve(__dirname, '..', 'data')

if (!fs.lstatSync(directoryPath).isDirectory()) {
  throw new Error('"data" is not a directory')
}

let normalizedFilesCount = 0
const errors = []

fs.readdirSync(directoryPath).forEach((fileName) => {
  const filePath = path.resolve(directoryPath, fileName)

  try {
    if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(filePath).isFile()) {
      throw new Error('is not an .mp3 file')
    }

    const fileBuffer = fs.readFileSync(filePath)
    const { title, artist, album, image, raw } = NodeID3.read(fileBuffer)
    if (!raw || !Object.keys(raw).length) {
      throw new Error("doesn't have readable ID3v2 tags")
    }

    const id3v1Offset = fileBuffer.length - 128
    const hasID3v1 = id3v1Offset >= 0 && fileBuffer.toString('latin1', id3v1Offset, id3v1Offset + 3) === 'TAG'
    const normalizedBuffer = NodeID3.write(
      { title, artist, album, image },
      hasID3v1 ? fileBuffer.subarray(0, id3v1Offset) : fileBuffer,
    )

    if (!NodeID3.removeTagsFromBuffer(normalizedBuffer)?.length) {
      throw new Error('no audio data remains after normalization')
    }

    fs.writeFileSync(filePath, normalizedBuffer)
    normalizedFilesCount += 1
  } catch (error) {
    errors.push(`"${fileName}": ${error.message}`)
  }
})

console.log(`Normalized files: ${normalizedFilesCount}, errors: ${errors.length}`)
errors.forEach((error) => console.error(error))

if (errors.length) {
  process.exitCode = 1
}
