const fs = require('fs')
const path = require('path')
const { TagLib } = require('taglib-wasm')

let normalizedFilesCount = 0
const errors = []

main().then(() => {
  console.log(`Normalized files: ${normalizedFilesCount}, errors: ${errors.length}`)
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
    const filePath = path.resolve(directoryPath, fileName)

    try {
      if (path.extname(fileName).toLowerCase() !== '.mp3' || !fs.lstatSync(filePath).isFile()) {
        throw new Error('is not an .mp3 file')
      }

      audioFile = await taglib.open(filePath, { partial: false })
      if (audioFile.getFormat() !== 'MP3') {
        throw new Error('is not an .mp3 file')
      }
      if (!audioFile.audioProperties()?.sampleRate) {
        throw new Error('no readable audio data')
      }

      const frames = audioFile.getId3v2Frames()
      if (!frames.length) {
        throw new Error("doesn't have readable ID3v2 tags")
      }

      const title = audioFile.getProperty('title')
      const artist = audioFile.getProperty('artist')
      const album = audioFile.getProperty('album')
      const picture = audioFile.getPictures()[0]

      if (title?.length > 1) {
        throw new Error('title has multiple values')
      }
      if (album?.length > 1) {
        throw new Error('album has multiple values')
      }

      Object.keys(audioFile.properties()).forEach((property) => {
        audioFile.removeProperty(property)
      })
      audioFile.getId3v2Frames().forEach(({ id }) => {
        audioFile.removeId3v2Frames(id)
      })

      audioFile.setProperties(
        {
          title: title?.length ? [title[0]] : [],
          artist: artist?.length ? [artist.join('; ')] : [],
          album: album?.length ? [album[0]] : [],
        },
        { strict: true },
      )
      audioFile.setPictures(picture ? [{ ...picture, type: 'FrontCover', description: '' }] : [])
      audioFile.save({ id3v2Version: 3, id3v1: 'remove' })
      normalizedFilesCount += 1
    } catch (error) {
      errors.push(`"${fileName}": ${error.message}`)
    } finally {
      audioFile?.dispose()
    }
  }
}
