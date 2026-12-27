import { rateLimit } from 'express-rate-limit'

const jsonLimitMessage = (message) => ({ message })

export function createLoginLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs ?? 15 * 60 * 1000,
    limit: options.limit ?? 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: jsonLimitMessage('Too many sign-in attempts. Please wait before trying again.'),
  })
}

export function createPublicEnquiryLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs ?? 60 * 60 * 1000,
    limit: options.limit ?? 12,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: jsonLimitMessage('Too many enquiry submissions. Please wait before submitting again.'),
  })
}

export function createAdminApiLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs ?? 15 * 60 * 1000,
    limit: options.limit ?? 300,
    keyGenerator: (req) => String(req.admin?._id ?? req.admin?.id ?? 'unknown-admin'),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: jsonLimitMessage('Too many dashboard requests. Please wait a moment before retrying.'),
  })
}

export function createAdminUploadLimiter(options = {}) {
  return rateLimit({
    windowMs: options.windowMs ?? 60 * 60 * 1000,
    limit: options.limit ?? 60,
    keyGenerator: (req) => String(req.admin?._id ?? req.admin?.id ?? 'unknown-admin'),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: jsonLimitMessage('Too many image changes. Please wait before uploading or replacing another image.'),
  })
}
