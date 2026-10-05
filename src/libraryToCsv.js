const fs = require('fs')
const path = require('path')
const NodeID3 = require('node-id3')

const directoryPath = path.resolve(__dirname, '..', '..', 'music-library')
const outputPath = path.resolve(__dirname, 'songs.csv')

const escapeCsv = value => {
  const stringValue = String(value ?? '')
  return `"${stringValue.replaceAll('"', '""')}"`
}

const fileNames = fs.readdirSync(directoryPath)

const songs = fileNames
  .filter(fileName => path.extname(fileName).toLowerCase() === '.mp3')
  .map(fileName => {
    const filePath = path.resolve(directoryPath, fileName)
    const tags = NodeID3.read(filePath)

    return {
      title: tags.title,
      artist: tags.artist,
      album: tags.album || '',
      fileName,
    }
  })
  .filter(song => {
    if (!song.title || !song.artist) {
      console.warn(
        `Skipping "${song.fileName}": missing title or artist`
      )
      return false
    }

    return true
  })

const csv = [
  'title,artist,album',
  ...songs.map(
    song => `${escapeCsv(song.title)},${escapeCsv(song.artist)},${escapeCsv(song.album)}`
  ),
].join('\n')

fs.writeFileSync(outputPath, csv, 'utf8')

console.log(`Exported ${songs.length} songs`)
console.log(`CSV created at: ${outputPath}`)