import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const output = 'dist'
const html = await readFile(join(output, 'index.html'), 'utf8')
const title = '<title>刘纪远 · UI视觉设计作品集</title>'

if (!html.includes(title)) throw new Error('Could not find the portfolio page title')

for (const route of ['visual', 'visual-design']) {
  const directory = join(output, route)
  await mkdir(directory, { recursive: true })
  await writeFile(
    join(directory, 'index.html'),
    html.replace(title, '<title>视觉设计 · 刘纪远作品集</title>'),
  )
}
