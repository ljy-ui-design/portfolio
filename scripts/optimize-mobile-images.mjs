import sharp from 'sharp'

const images = [
  ['profile/badge-photo.webp', 'profile/nav-avatar.webp', 256, 80],
  ['loading/plush-phone.webp', 'loading/plush-phone-small.webp', 768, 80],
  ['hero/mobile/scene.webp', 'hero/mobile/scene-small.webp', 1200, 82],
]

for (const [source, destination, width, quality] of images) {
  await sharp(`public/assets/${source}`)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality, effort: 6 })
    .toFile(`public/assets/${destination}`)
}
