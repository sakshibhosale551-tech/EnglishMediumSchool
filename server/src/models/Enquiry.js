import mongoose from 'mongoose'

const enquirySchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true, maxlength: 100 },
  parentName: { type: String, required: true, trim: true, maxlength: 100 },
  phone: { type: String, required: true, trim: true, maxlength: 20 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
  classApplyingFor: { type: String, required: true, trim: true, maxlength: 80 },
  message: { type: String, trim: true, maxlength: 1500, default: '' },
  status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
}, { timestamps: true })

export const Enquiry = mongoose.model('Enquiry', enquirySchema)
