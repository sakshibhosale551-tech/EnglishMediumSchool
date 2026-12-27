import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import apiRouter from './routes/index.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { createCloudinaryStorage } from './services/cloudinaryStorage.js'
import { connectDatabase } from './services/database.js'
import { createCorsOptions } from './config/cors.js'
import { createLoginLimiter, createPublicEnquiryLimiter } from './middleware/rateLimits.js'

export function createApp({ mediaStorage = createCloudinaryStorage(), databaseConnect = connectDatabase } = {}) {
  const app = express()
  app.locals.mediaStorage = mediaStorage
  app.disable('x-powered-by')
  app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false)
  app.use(helmet())
  app.use(cors(createCorsOptions()))
  app.use(express.json({ limit: '20kb' }))
  app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
  app.use('/api/auth/login', createLoginLimiter())
  const publicEnquiryLimiter = createPublicEnquiryLimiter()
  app.use('/api/enquiries', (req, res, next) => req.method === 'POST' ? publicEnquiryLimiter(req, res, next) : next())
  app.use('/api', (req, res, next) => {
    Promise.resolve().then(() => databaseConnect()).then(() => next()).catch(next)
  })
  app.use('/api', apiRouter)
  app.use(notFound)
  app.use(errorHandler)
  return app
}

export const app = createApp()
export default app
