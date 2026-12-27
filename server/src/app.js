import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import apiRouter from './routes/index.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { createCloudinaryStorage } from './services/cloudinaryStorage.js'
import { createCorsOptions } from './config/cors.js'
import { createLoginLimiter } from './middleware/rateLimits.js'

export function createApp({ mediaStorage = createCloudinaryStorage() } = {}) {
  const app = express()
  app.locals.mediaStorage = mediaStorage
  app.disable('x-powered-by')
  app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false)
  app.use(helmet())
  app.use(cors(createCorsOptions()))
  app.use(express.json({ limit: '20kb' }))
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/auth/login', createLoginLimiter())
  app.use('/api', apiRouter)
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export const app = createApp()
export default app
