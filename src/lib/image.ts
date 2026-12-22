import type { SyntheticEvent } from 'react'

export function handleImageError(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget
  if (image.dataset.fallbackApplied) return
  image.dataset.fallbackApplied = 'true'
  image.src = '/image-placeholder.svg'
  image.alt = 'Image preview unavailable'
}
