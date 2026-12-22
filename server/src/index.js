import { environmentLoadError } from './config/environment.js'
import mongoose from 'mongoose'
import { pathToFileURL } from 'node:url'

const { app } = await import('./app.js')

function safeErrorMessage(error) {
  let message = error instanceof Error ? error.message : String(error)
  for (const secret of [process.env.MONGODB_URI, process.env.JWT_SECRET]) {
    if (secret) message = message.replaceAll(secret, '[redacted]')
  }
  return message.replace(/mongodb(?:\+srv)?:\/\/[^\s'"]+/gi, '[redacted MongoDB URI]')
}

function withTimeout(promise, timeoutMs, message) {
  let timeout
  const timeoutPromise = new Promise((_, reject) => {
    timeout = setTimeout(() => reject(new Error(message)), timeoutMs)
  })

  return Promise.race([promise, timeoutPromise]).finally(() => clearTimeout(timeout))
}

export async function startServer() {
  if (environmentLoadError) {
    throw new Error('Unable to load the server environment file.')
  }

  const uri = process.env.MONGODB_URI
  const secret = process.env.JWT_SECRET
  const port = Number(process.env.PORT ?? 5001)

  if (!uri) {
    throw new Error('MONGODB_URI is required. Configure server/.env.')
  }

  if (!secret || secret.length < 32 || secret === 'replace-with-a-long-random-secret') {
    throw new Error('Set JWT_SECRET to a unique random value with at least 32 characters.')
  }

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid TCP port number.')
  }

  console.info('MongoDB connection started')
  await withTimeout(
    mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000
    }),
    10_000,
    'MongoDB connection did not complete within 10 seconds.'
  )
  console.info('MongoDB connected')

  return new Promise((resolve, reject) => {
    const server = app.listen(port, '0.0.0.0', () => {
      console.log(`School API listening on port ${port}`)
      resolve(server)
    })

    server.once('error', reject)
  })
}

const isMain = process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href

if (isMain) {
  startServer().catch(async (error) => {
    console.error(`Unable to start school API: ${safeErrorMessage(error)}`)
    if (mongoose) {
      try {
        await mongoose.disconnect()
      } catch (cleanupError) {
        console.error(`MongoDB cleanup failed: ${safeErrorMessage(cleanupError)}`)
      }
    }
    process.exitCode = 1
  })

  for (const signal of ['SIGINT', 'SIGTERM']) {
    process.once(signal, async () => {
      if (mongoose) await mongoose.disconnect()
      process.exit(0)
    })
  }
}
