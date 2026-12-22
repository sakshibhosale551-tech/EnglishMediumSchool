import mongoose from 'mongoose'

const schoolSettingsSchema = new mongoose.Schema({
  key: { type: String, required: true, unique: true, default: 'primary' },
  schoolName: { type: String, trim: true, maxlength: 120, default: 'Your School Name' },
  tagline: { type: String, trim: true, maxlength: 180, default: 'A happy place to learn, grow & belong' },
  heroHeading: { type: String, trim: true, maxlength: 180, default: '' },
  heroSubheading: { type: String, trim: true, maxlength: 500, default: '' },
  introduction: { type: String, trim: true, maxlength: 2000, default: '' },
  vision: { type: String, trim: true, maxlength: 1000, default: '' },
  mission: { type: String, trim: true, maxlength: 1000, default: '' },
  principalWelcome: { type: String, trim: true, maxlength: 1500, default: '' },
  address: { type: String, trim: true, maxlength: 500, default: '' },
  phone: { type: String, trim: true, maxlength: 30, default: '' },
  email: { type: String, trim: true, lowercase: true, maxlength: 160, default: '' },
  officeHours: { type: String, trim: true, maxlength: 300, default: '' },
  facebookUrl: { type: String, trim: true, maxlength: 500, default: '' },
  instagramUrl: { type: String, trim: true, maxlength: 500, default: '' },
}, { timestamps: true })

export const SchoolSettings = mongoose.model('SchoolSettings', schoolSettingsSchema)
