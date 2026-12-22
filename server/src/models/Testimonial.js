import mongoose from 'mongoose'

const testimonialSchema = new mongoose.Schema({
  quote: { type: String, required: true, trim: true, maxlength: 1200 },
  name: { type: String, required: true, trim: true, maxlength: 120 },
  role: { type: String, required: true, trim: true, maxlength: 120 },
  published: { type: Boolean, default: true },
}, { timestamps: true })

export const Testimonial = mongoose.model('Testimonial', testimonialSchema)
