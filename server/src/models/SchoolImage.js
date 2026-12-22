import mongoose from 'mongoose'

const schoolImageSchema = new mongoose.Schema({
  category: { type: String, enum: ['hero', 'gallery', 'facility'], required: true, index: true },
  slot: { type: String, enum: ['homepage-hero'], unique: true, sparse: true },
  title: { type: String, trim: true, maxlength: 120, default: '' },
  altText: { type: String, required: true, trim: true, maxlength: 300 },
  url: { type: String, required: true, trim: true, maxlength: 1000 },
  publicId: { type: String, required: true, unique: true, trim: true, maxlength: 300 },
  format: { type: String, trim: true, maxlength: 20, default: '' },
  bytes: { type: Number, min: 0, default: 0 },
  width: { type: Number, min: 0, default: 0 },
  height: { type: Number, min: 0, default: 0 },
}, { timestamps: true })

export const SchoolImage = mongoose.model('SchoolImage', schoolImageSchema)
