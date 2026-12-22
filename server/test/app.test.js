import test from 'node:test'
import assert from 'node:assert/strict'
import { createCorsOptions } from '../src/config/cors.js'
import { createApp } from '../src/app.js'

test('CORS configuration allows the configured frontend and PATCH requests', () => {
  const options = createCorsOptions({ CLIENT_ORIGIN: 'https://school.example.test, https://admin.example.test' })
  assert.deepEqual(options.origin, ['https://school.example.test', 'https://admin.example.test'])
  assert.ok(options.methods.includes('PATCH'))
  assert.ok(options.allowedHeaders.includes('Authorization'))
})

test('health endpoint returns HTTP 200 and the expected status', async (t) => {
  const server = createApp().listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  t.after(() => new Promise((resolve) => server.close(resolve)))

  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const response = await fetch(`http://127.0.0.1:${address.port}/api/health`)

  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
})
