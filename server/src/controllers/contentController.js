import { Announcement } from '../models/Announcement.js'
import { SchoolSettings } from '../models/SchoolSettings.js'
import { Testimonial } from '../models/Testimonial.js'

export async function getPublicSettings(req, res) {
  const settings = await SchoolSettings.findOne({ key: 'primary' }).select('-_id -key -__v').lean()
  res.json({ settings: settings ?? new SchoolSettings().toObject() })
}

export async function updateSettings(req, res) {
  const settings = await SchoolSettings.findOneAndUpdate(
    { key: 'primary' },
    { $set: req.body, $setOnInsert: { key: 'primary' } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  ).select('-__v')
  res.json({ settings })
}

export async function listPublicAnnouncements(req, res) {
  const announcements = await Announcement.find({ published: true }).sort({ publishedAt: -1 }).lean()
  res.json({ announcements })
}

export async function listAnnouncements(req, res) {
  const announcements = await Announcement.find().sort({ publishedAt: -1 }).lean()
  res.json({ announcements })
}

export async function createAnnouncement(req, res) {
  res.status(201).json({ announcement: await Announcement.create(req.body) })
}

export async function updateAnnouncement(req, res) {
  const announcement = await Announcement.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!announcement) return res.status(404).json({ message: 'Announcement not found.' })
  res.json({ announcement })
}

export async function deleteAnnouncement(req, res) {
  const announcement = await Announcement.findByIdAndDelete(req.params.id)
  if (!announcement) return res.status(404).json({ message: 'Announcement not found.' })
  res.status(204).end()
}

export async function listPublicTestimonials(req, res) {
  const testimonials = await Testimonial.find({ published: true }).sort({ createdAt: -1 }).lean()
  res.json({ testimonials })
}

export async function listTestimonials(req, res) {
  const testimonials = await Testimonial.find().sort({ createdAt: -1 }).lean()
  res.json({ testimonials })
}

export async function createTestimonial(req, res) {
  res.status(201).json({ testimonial: await Testimonial.create(req.body) })
}

export async function updateTestimonial(req, res) {
  const testimonial = await Testimonial.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!testimonial) return res.status(404).json({ message: 'Testimonial not found.' })
  res.json({ testimonial })
}

export async function deleteTestimonial(req, res) {
  const testimonial = await Testimonial.findByIdAndDelete(req.params.id)
  if (!testimonial) return res.status(404).json({ message: 'Testimonial not found.' })
  res.status(204).end()
}
