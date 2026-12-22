import 'dotenv/config'
import mongoose from 'mongoose'
import { AdminProvisioningInputError, provisionAdminAccount } from '../services/adminProvisioning.js'

try {
  if (!process.env.MONGODB_URI) throw new AdminProvisioningInputError('MONGODB_URI is required.')

  await mongoose.connect(process.env.MONGODB_URI)
  const account = await provisionAdminAccount({
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
    name: process.env.ADMIN_NAME,
  })
  console.log(`Administrator ${account.email} ${account.created ? 'created' : 'updated'}.`)
} catch (error) {
  if (error instanceof AdminProvisioningInputError) console.error(error.message)
  else console.error('Administrator setup failed due to a database or hashing error.')
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
