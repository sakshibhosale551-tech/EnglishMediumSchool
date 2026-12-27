import test from 'node:test'
import assert from 'node:assert/strict'
import bcrypt from 'bcryptjs'
import { Admin } from '../src/models/Admin.js'
import { login } from '../src/controllers/authController.js'
import { AdminProvisioningInputError, provisionAdminAccount, resetAdminPassword } from '../src/services/adminProvisioning.js'

test('provisions and updates a bcrypt-backed administrator accepted by login', async () => {
  const calls = []
  let storedAdmin
  const adminModel = {
    async updateOne(filter, update, options) {
      calls.push({ filter, update, options })
      storedAdmin = {
        id: 'test-admin-id',
        _id: 'test-admin-id',
        email: update.$setOnInsert.email,
        name: calls.length === 1 ? update.$setOnInsert.name : storedAdmin.name,
        passwordHash: update.$set.passwordHash,
      }
      return { upsertedCount: calls.length === 1 ? 1 : 0 }
    },
  }

  const first = await provisionAdminAccount({
    email: '  Admin@example.test ',
    password: 'Initial-Test-Password-1',
    name: 'Test Administrator',
  }, adminModel)
  assert.deepEqual(first, { email: 'admin@example.test', created: true })

  const updatedPassword = 'Updated-Test-Password-2'
  const updated = await provisionAdminAccount({
    email: 'admin@example.test',
    password: updatedPassword,
    name: 'Replacement Name',
  }, adminModel)
  assert.deepEqual(updated, { email: 'admin@example.test', created: false })
  assert.deepEqual(calls[1].filter, { email: 'admin@example.test' })
  assert.equal(calls[1].options.upsert, true)
  assert.equal(calls[1].options.runValidators, true)
  assert.equal(storedAdmin.name, 'Test Administrator')
  assert.notEqual(storedAdmin.passwordHash, updatedPassword)
  assert.equal(await bcrypt.compare(updatedPassword, storedAdmin.passwordHash), true)
  assert.equal(await bcrypt.compare('Initial-Test-Password-1', storedAdmin.passwordHash), false)

  const originalFindOne = Admin.findOne
  const originalJwtSecret = process.env.JWT_SECRET
  process.env.JWT_SECRET = 'test-secret-with-more-than-thirty-two-characters'
  Admin.findOne = (filter) => ({
    async select(fields) {
      assert.deepEqual(filter, { email: 'admin@example.test' })
      assert.equal(fields, '+passwordHash')
      return storedAdmin
    },
  })

  try {
    const response = {
      json(body) {
        this.body = body
        return this
      },
    }
    await login({ body: { email: 'ADMIN@example.test', password: updatedPassword } }, response)
    assert.ok(response.body.token)
    assert.deepEqual(response.body.admin, {
      id: 'test-admin-id',
      name: 'Test Administrator',
      email: 'admin@example.test',
    })
    assert.equal(JSON.stringify(response.body).includes(updatedPassword), false)
    assert.equal(JSON.stringify(response.body).includes(storedAdmin.passwordHash), false)
  } finally {
    Admin.findOne = originalFindOne
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = originalJwtSecret
  }
})

test('rejects invalid emails and short passwords without writing an account', async () => {
  let updateCalled = false
  const adminModel = {
    async updateOne() {
      updateCalled = true
      return { upsertedCount: 0 }
    },
  }

  await assert.rejects(
    provisionAdminAccount({ email: 'admin@123', password: 'a-valid-long-password' }, adminModel),
    AdminProvisioningInputError,
  )
  await assert.rejects(
    provisionAdminAccount({ email: 'admin@example.test', password: 'short' }, adminModel),
    AdminProvisioningInputError,
  )
  assert.equal(updateCalled, false)
})

test('secure password reset updates only an existing account with a bcrypt hash', async () => {
  const calls = []
  let storedHash = await bcrypt.hash('Previous-Password-123', 12)
  const adminModel = {
    async updateOne(filter, update, options) {
      calls.push({ filter, update, options })
      if (filter.email !== 'owner@example.test') return { matchedCount: 0 }
      storedHash = update.$set.passwordHash
      return { matchedCount: 1 }
    },
  }

  const result = await resetAdminPassword({ email: ' OWNER@example.test ', password: 'Recovered-Password-456' }, adminModel)
  assert.deepEqual(result, { email: 'owner@example.test', updated: true })
  assert.deepEqual(calls[0].filter, { email: 'owner@example.test' })
  assert.deepEqual(calls[0].options, { runValidators: true })
  assert.equal(await bcrypt.compare('Recovered-Password-456', storedHash), true)
  assert.equal(await bcrypt.compare('Previous-Password-123', storedHash), false)

  const missing = await resetAdminPassword({ email: 'missing@example.test', password: 'Recovered-Password-456' }, adminModel)
  assert.deepEqual(missing, { email: 'missing@example.test', updated: false })
  await assert.rejects(
    resetAdminPassword({ email: 'owner@example.test', password: 'too-short' }, adminModel),
    AdminProvisioningInputError,
  )
  assert.equal(calls.length, 2)
})
