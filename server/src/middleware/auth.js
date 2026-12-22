import jwt from 'jsonwebtoken'
import { Admin } from '../models/Admin.js'

export async function requireAdmin(req, res, next) {
  try {
    const header = req.get('authorization') ?? ''
    const [scheme, token] = header.split(' ')
    if (scheme !== 'Bearer' || !token) return res.status(401).json({ message: 'Please sign in to continue.' })
    const secret = process.env.JWT_SECRET
    if (!secret) throw new Error('JWT_SECRET is not configured')
    const payload = jwt.verify(token, secret, { algorithms: ['HS256'] })
    const admin = await Admin.findById(payload.sub).select('_id email name')
    if (!admin) return res.status(401).json({ message: 'Administrator account is no longer available.' })
    req.admin = admin
    next()
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') return res.status(401).json({ message: 'Your session has expired. Please sign in again.' })
    next(error)
  }
}
