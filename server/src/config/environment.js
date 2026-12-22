import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const envPath = resolve(dirname(fileURLToPath(import.meta.url)), '../../.env')
const envLoadResult = dotenv.config({ path: envPath })

export const environmentLoadError = envLoadResult.error && envLoadResult.error.code !== 'ENOENT'
  ? envLoadResult.error
  : null

if (environmentLoadError) {
  console.error('Unable to load the server environment file.')
} else {
  console.info('Environment loaded')
}
