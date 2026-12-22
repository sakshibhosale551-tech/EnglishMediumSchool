import mongoose from 'mongoose'

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  bio: { type: String, trim: true, maxlength: 800, default: '' },
  photoUrl: { type: String, trim: true, maxlength: 500, default: '' },
  photoPublicId: { type: String, trim: true, maxlength: 300, default: '' },
  published: { type: Boolean, default: true },
}, { timestamps: true })

export const Teacher = mongoose.model('Teacher', teacherSchema)
