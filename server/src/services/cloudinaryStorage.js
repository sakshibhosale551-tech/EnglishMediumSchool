import { Readable } from 'node:stream'
import { HttpError } from '../errors.js'

export function createCloudinaryStorage(env = process.env) {
  const credentials = {
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
    secure: true,
  }
  const configured = Boolean(credentials.cloud_name && credentials.api_key && credentials.api_secret)

  return {
    configured,
    async upload(buffer, { category }) {
      if (!configured) throw new HttpError(503, 'Image storage is not configured.')
      const { v2: cloudinary } = await import('cloudinary')
      cloudinary.config(credentials)
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream({
          folder: `english-medium-school/${category}`,
          resource_type: 'image',
          allowed_formats: ['jpg', 'jpeg', 'png', 'webp', 'avif'],
          unique_filename: true,
          overwrite: false,
        }, (error, result) => {
          if (error || !result?.secure_url || !result.public_id) {
            reject(new HttpError(502, 'Image upload failed. Please try again.'))
            return
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            format: result.format,
            bytes: result.bytes,
            width: result.width,
            height: result.height,
          })
        })
        Readable.from(buffer).pipe(stream)
      })
    },
    async delete(publicId) {
      if (!configured) throw new HttpError(503, 'Image storage is not configured.')
      const { v2: cloudinary } = await import('cloudinary')
      cloudinary.config(credentials)
      try {
        const result = await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true })
        if (result.result !== 'ok' && result.result !== 'not found') throw new Error('Cloudinary deletion failed.')
      } catch {
        throw new HttpError(502, 'Image deletion failed. Please try again.')
      }
    },
  }
}
