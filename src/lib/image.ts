import type { SyntheticEvent } from 'react'

const supportedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
const maxImageBytes = 5 * 1024 * 1024

export function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied) return
  image.dataset.fallbackApplied = 'true'
  image.src = '/image-placeholder.svg'
  image.alt = 'Image preview unavailable'
}

export function validateImageFile(file: File) {
  if (!supportedImageTypes.includes(file.type)) throw new Error('Choose a JPEG, PNG, WebP, or AVIF image.')
  if (file.size > maxImageBytes) throw new Error('Images must be 5 MB or smaller.')
}
