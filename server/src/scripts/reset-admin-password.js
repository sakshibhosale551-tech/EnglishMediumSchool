import 'dotenv/config'
import mongoose from 'mongoose'
import { createInterface } from 'node:readline'
import { resetAdminPassword, AdminProvisioningInputError } from '../services/adminProvisioning.js'

function ask(question) {
  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  return terminal.question(question).finally(() => terminal.close())
}

function askHidden(question) {
  return new Promise((resolve, reject) => {
    const input = process.stdin
    if (!input.isTTY || typeof input.setRawMode !== 'function') {
      reject(new AdminProvisioningInputError('Password entry requires an interactive terminal.'))
      return
    }

    let value = ''
    const finish = (error) => {
      input.off('data', onData)
      input.setRawMode(false)
      input.pause()
      process.stdout.write('\n')
      if (error) reject(error)
      else resolve(value)
    }
    const onData = (chunk) => {
      for (const character of chunk.toString('utf8')) {
        if (character === '\u0003') return finish(new AdminProvisioningInputError('Password reset cancelled.'))
        if (character === '\r' || character === '\n') return finish()
        if (character === '\u007f' || character === '\b') value = value.slice(0, -1)
        else if (character >= ' ') value += character
      }
    }

    process.stdout.write(question)
    input.setEncoding('utf8')
    input.setRawMode(true)
    input.on('data', onData)
    input.resume()
  })
}

try {
  if (!process.stdin.isTTY) throw new AdminProvisioningInputError('Run this command directly in an interactive terminal.')
  if (!process.env.MONGODB_URI) throw new AdminProvisioningInputError('MONGODB_URI is required in the authorized server environment.')

  await mongoose.connect(process.env.MONGODB_URI)
  const email = (await ask('Existing admin email: ')).trim()
  const password = await askHidden('New password (12–200 characters; input hidden): ')
  const confirmation = await askHidden('Confirm new password (input hidden): ')
  if (password !== confirmation) throw new AdminProvisioningInputError('The passwords did not match; no account was changed.')

  const result = await resetAdminPassword({ email, password })
  if (!result.updated) throw new AdminProvisioningInputError('No existing administrator matches that email; no account was created or changed.')
  console.log('Administrator password updated. Sign in with that email and the new password.')
} catch (error) {
  if (error instanceof AdminProvisioningInputError) console.error(error.message)
  else console.error('Administrator password reset failed due to a database or hashing error.')
  process.exitCode = 1
} finally {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect()
}
