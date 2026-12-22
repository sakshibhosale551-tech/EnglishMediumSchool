import mongoose from 'mongoose'

const facilitySchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 600 },
  order: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
}, { timestamps: true })

export const Facility = mongoose.model('Facility', facilitySchema)
