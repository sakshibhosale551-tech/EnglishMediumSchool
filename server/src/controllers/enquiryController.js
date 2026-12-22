import { Enquiry } from '../models/Enquiry.js'

export async function createEnquiry(req, res) {
  const enquiry = await Enquiry.create(req.body)
  res.status(201).json({ message: 'Thanks for getting in touch. Our school team will contact you soon.', enquiryId: enquiry.id })
}

export async function listEnquiries(req, res) {
  const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(500).lean()
  res.json({ enquiries })
}

export async function deleteEnquiry(req, res) {
  const enquiry = await Enquiry.findByIdAndDelete(req.params.id)
  if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' })
  res.status(204).end()
}

export async function updateEnquiryStatus(req, res) {
  const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
  if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' })
  res.json({ enquiry })
}
