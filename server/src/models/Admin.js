import mongoose from 'mongoose'

const adminSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  name: { type: String, trim: true, maxlength: 100, default: 'Administrator' },
}, { timestamps: true })

export const Admin = mongoose.model('Admin', adminSchema)
