import bcrypt from 'bcryptjs'
import { Admin } from '../models/Admin.js'
import { loginSchema } from '../validation/schemas.js'

export class AdminProvisioningInputError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AdminProvisioningInputError'
  }
}

export async function provisionAdminAccount({ email, password, name }, adminModel = Admin) {
  const credentials = loginSchema.safeParse({ email, password })
  if (!credentials.success) {
    throw new AdminProvisioningInputError('ADMIN_EMAIL must be valid and ADMIN_PASSWORD must be between 12 and 200 characters.')
  }
  if (password.length < 12) {
    throw new AdminProvisioningInputError('ADMIN_PASSWORD must be between 12 and 200 characters.')
  }

  const normalizedEmail = credentials.data.email.toLowerCase()
  const normalizedName = typeof name === 'string' && name.trim() ? name.trim() : 'Administrator'
  if (normalizedName.length > 100) {
    throw new AdminProvisioningInputError('ADMIN_NAME must be no more than 100 characters.')
  }

  const passwordHash = await bcrypt.hash(password, 12)
  const result = await adminModel.updateOne(
    { email: normalizedEmail },
    {
      $set: { passwordHash },
      $setOnInsert: { email: normalizedEmail, name: normalizedName },
    },
    { upsert: true, runValidators: true, setDefaultsOnInsert: true },
  )

  return { email: normalizedEmail, created: result.upsertedCount === 1 }
}

export async function resetAdminPassword({ email, password }, adminModel = Admin) {
  const credentials = loginSchema.safeParse({ email, password })
  if (!credentials.success || password.length < 12) {
    throw new AdminProvisioningInputError('Email must be valid and the new password must be between 12 and 200 characters.')
  }

  const normalizedEmail = credentials.data.email.toLowerCase()
  const passwordHash = await bcrypt.hash(password, 12)
  const result = await adminModel.updateOne(
    { email: normalizedEmail },
    { $set: { passwordHash } },
    { runValidators: true },
  )

  if (result.matchedCount !== 1) return { email: normalizedEmail, updated: false }
  return { email: normalizedEmail, updated: true }
}
