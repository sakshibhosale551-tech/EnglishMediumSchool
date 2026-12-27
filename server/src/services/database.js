import mongoose from 'mongoose'

let connectionPromise

export function connectDatabase(uri = process.env.MONGODB_URI) {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose.connection)
  if (!uri) {
    const error = new Error('MONGODB_URI is not configured.')
    error.status = 503
    return Promise.reject(error)
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    }).catch((error) => {
      connectionPromise = undefined
      throw error
    })
  }

  return connectionPromise
}
