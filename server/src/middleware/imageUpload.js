import multer from 'multer'
import { HttpError } from '../errors.js'

const allowedMimeTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif'])

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1, fields: 4, parts: 5 },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(new HttpError(400, 'Upload a JPEG, PNG, WebP, or AVIF image.'))
      return
    }
    callback(null, true)
  },
})

export function detectImageFormat(buffer) {
  if (!Buffer.isBuffer(buffer)) return null
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg'
  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (buffer.length >= 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') return 'webp'
  if (buffer.length >= 12 && buffer.toString('ascii', 4, 8) === 'ftyp' && ['avif', 'avis'].includes(buffer.toString('ascii', 8, 12))) return 'avif'
  return null
}

export function requireValidImage(file) {
  if (!file) throw new HttpError(400, 'Select an image to upload.')
  const format = detectImageFormat(file.buffer)
  const expected = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' }[file.mimetype]
  if (!format || format !== expected) throw new HttpError(400, 'The uploaded file is not a supported image.')
  return format
}

