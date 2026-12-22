import mongoose from 'mongoose'

const schoolClassSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  ageRange: { type: String, trim: true, maxlength: 60, default: '' },
  description: { type: String, required: true, trim: true, maxlength: 500 },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: true })

export const SchoolClass = mongoose.model('SchoolClass', schoolClassSchema)
