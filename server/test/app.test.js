import test from 'node:test'
import assert from 'node:assert/strict'
import express from 'express'
import jwt from 'jsonwebtoken'
import { createCorsOptions } from '../src/config/cors.js'
import { createApp } from '../src/app.js'
import { createAdminApiLimiter } from '../src/middleware/rateLimits.js'
import { Admin } from '../src/models/Admin.js'
import { Enquiry } from '../src/models/Enquiry.js'

test('CORS configuration allows the configured frontend and PATCH requests', () => {
  const options = createCorsOptions({ CLIENT_ORIGIN: 'https://school.example.test, https://admin.example.test' })
  assert.deepEqual(options.origin, ['http://localhost:5173', 'https://school.example.test', 'https://admin.example.test'])
  assert.ok(options.methods.includes('PATCH'))
  assert.ok(options.allowedHeaders.includes('Authorization'))
})

test('health endpoint returns HTTP 200 and the expected status', async (t) => {
  let databaseConnectCalls = 0
  const server = createApp({ databaseConnect: async () => { databaseConnectCalls += 1 } }).listen(0, '127.0.0.1')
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
  assert.equal(databaseConnectCalls, 0)
})

test('public enquiry limit is isolated to submissions and returns a clear 429', async (t) => {
  const originalSecret = process.env.JWT_SECRET
  const originalFindAdmin = Admin.findById
  const originalFindEnquiries = Enquiry.find
  const adminId = '64b000000000000000000001'
  const secret = 'rate-limit-regression-test-secret-32-chars'
  let databaseConnectCalls = 0
  process.env.JWT_SECRET = secret
  Admin.findById = () => ({ select: async () => ({ _id: adminId, id: adminId, name: 'Test Admin', email: 'admin@example.test' }) })
  Enquiry.find = () => ({ sort() { return this }, limit() { return this }, lean: async () => [] })

  const server = createApp({ databaseConnect: async () => { databaseConnectCalls += 1 } }).listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve))
    Admin.findById = originalFindAdmin
    Enquiry.find = originalFindEnquiries
    if (originalSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = originalSecret
  })

  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const api = `http://127.0.0.1:${address.port}/api`
  const adminToken = jwt.sign({}, secret, { subject: adminId, expiresIn: '1h' })
  const firstAdminRead = await fetch(`${api}/enquiries`, { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(firstAdminRead.status, 200)
  assert.equal(databaseConnectCalls, 1)

  for (let attempt = 0; attempt < 12; attempt += 1) {
    const response = await fetch(`${api}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    })
    assert.equal(response.status, 400)
  }

  const limited = await fetch(`${api}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })
  assert.equal(limited.status, 429)
  assert.match((await limited.json()).message, /Too many enquiry submissions/)

  const adminReadAfterPublicLimit = await fetch(`${api}/enquiries`, { headers: { Authorization: `Bearer ${adminToken}` } })
  assert.equal(adminReadAfterPublicLimit.status, 200)
  assert.equal(databaseConnectCalls, 14)
})

test('authenticated admin rate limit is per admin and allows dashboard-sized bursts', async (t) => {
  const app = express()
  app.use((req, res, next) => {
    req.admin = { id: req.get('x-test-admin') || 'admin-one' }
    next()
  })
  app.use(createAdminApiLimiter({ limit: 2, windowMs: 60_000 }))
  app.get('/api/classes', (req, res) => res.json({ admin: req.admin.id }))
  const server = app.listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  t.after(() => new Promise((resolve) => server.close(resolve)))

  const address = server.address()
  assert.ok(address && typeof address !== 'string')
  const endpoint = `http://127.0.0.1:${address.port}/api/classes`
  for (let request = 0; request < 2; request += 1) assert.equal((await fetch(endpoint)).status, 200)
  const limited = await fetch(endpoint)
  assert.equal(limited.status, 429)
  assert.match((await limited.json()).message, /Too many dashboard requests/)
  assert.equal((await fetch(endpoint, { headers: { 'X-Test-Admin': 'admin-two' } })).status, 200)
})
