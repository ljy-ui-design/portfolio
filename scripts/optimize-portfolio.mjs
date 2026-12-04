import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'

const root = path.resolve('public/assets/portfolio')

async function collect(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(entry => {
    const file = path.join(dir, entry.name)
    return entry.isDirectory() ? collect(file) : Promise.resolve(entry.name.endsWith('.png') ? [file] : [])
  }))
  return nested.flat()
}

const files = await collect(root)
let next = 0
let originalBytes = 0
let optimizedBytes = 0

await Promise.all(Array.from({ length: 4 }, async () => {
  while (next < files.length) {
    const source = files[next++]
    const target = source.replace(/\.png$/i, '.webp')
    await sharp(source).webp({ quality: 92, effort: 4 }).toFile(target)
    originalBytes += (await stat(source)).size
    optimizedBytes += (await stat(target)).size
  }
}))

console.log(`Converted ${files.length} images: ${(originalBytes / 1048576).toFixed(1)} MiB → ${(optimizedBytes / 1048576).toFixed(1)} MiB`)
