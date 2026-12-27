export function createCorsOptions(env = process.env) {
  const configuredOrigins = (env.CLIENT_ORIGIN ?? '').split(',').map((origin) => origin.trim()).filter(Boolean)
  const origins = [...new Set(['http://localhost:5173', ...configuredOrigins])]
  return {
    origin: origins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }
}
