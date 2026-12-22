import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Admin } from '../models/Admin.js'

export async function login(req, res) {
  const email = req.body.email.toLowerCase()
  const admin = await Admin.findOne({ email }).select('+passwordHash')
  const valid = admin && await bcrypt.compare(req.body.password, admin.passwordHash)
  if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' })
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32) throw new Error('Set JWT_SECRET to a random value with at least 32 characters.')
  const token = jwt.sign({}, secret, { subject: admin.id, expiresIn: process.env.JWT_EXPIRES_IN ?? '8h' })
  res.json({ token, admin: { id: admin.id, name: admin.name, email: admin.email } })
}
