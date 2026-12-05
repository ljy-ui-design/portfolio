import sharp from 'sharp'
import { join } from 'node:path'

const assets = [
  'loading/plush-computer',
  'loading/plush-phone',
  'loading/portfolio-cover',
  'hero/title',
  'hero/person',
  'hero/hero-background',
  'hero/mobile/scene',
  'hero/mobile/background',
  'hero/mobile/offer-ribbons',
  'profile/badge-photo',
]

for (const asset of assets) {
  const input = join('public', 'assets', `${asset}.png`)
  const output = join('public', 'assets', `${asset}.webp`)
  await sharp(input).webp({ quality: 88, effort: 6 }).toFile(output)
}
