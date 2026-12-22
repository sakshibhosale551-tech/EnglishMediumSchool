export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found.' })
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error)
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Images must be 5 MB or smaller.' })
  if (error.name === 'MulterError') return res.status(400).json({ message: 'Upload one supported image at a time.' })
  if (error.name === 'ValidationError') return res.status(400).json({ message: 'The submitted information is invalid.', errors: Object.values(error.errors).map((item) => ({ field: item.path, message: item.message })) })
  if (error.code === 11000) return res.status(409).json({ message: 'An account with that email already exists.' })
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'Request body must contain valid JSON.' })
  if (error.type === 'entity.too.large') return res.status(413).json({ message: 'Request body is too large.' })
  console.error('Unhandled API error:', error.name ?? 'Error')
  res.status(error.status ?? 500).json({ message: error.status ? error.message : 'Something went wrong. Please try again.' })
}
