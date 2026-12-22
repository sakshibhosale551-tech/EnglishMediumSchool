import test from 'node:test'
import assert from 'node:assert/strict'

const hasCloudinaryCredentials = process.env.RUN_CLOUDINARY_LIVE_TESTS === '1' && Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)

test('live Cloudinary upload and deletion', { skip: !hasCloudinaryCredentials }, async () => {
  const { createCloudinaryStorage } = await import('../src/services/cloudinaryStorage.js')
  const storage = createCloudinaryStorage()
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j2ioAAAAASUVORK5CYII=', 'base64')
  const uploaded = await storage.upload(png, { category: 'gallery' })
  try {
    assert.match(uploaded.url, /^https:\/\//)
    assert.ok(uploaded.publicId)
    assert.equal(uploaded.format, 'png')
  } finally {
    await storage.delete(uploaded.publicId)
  }
})
