import mongoose from 'mongoose'

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  role: { type: String, required: true, trim: true, maxlength: 100 },
  qualification: { type: String, trim: true, maxlength: 200, default: '' },
  experienceYears: { type: Number, min: 0, max: 60, default: 0 },
  bio: { type: String, trim: true, maxlength: 800, default: '' },
  photoUrl: { type: String, trim: true, maxlength: 500, default: '' },
  photoPublicId: { type: String, trim: true, maxlength: 300, default: '' },
  published: { type: Boolean, default: true },
  isDemo: { type: Boolean, default: false },
}, { timestamps: true })

export const Teacher = mongoose.model('Teacher', teacherSchema)
