import { Facility } from '../models/Facility.js'

export async function listPublicFacilities(req, res) {
  const facilities = await Facility.find({ published: true }).sort({ order: 1, title: 1 }).select('title description').lean()
  res.json({ facilities })
}

export async function listFacilities(req, res) {
  const facilities = await Facility.find().sort({ order: 1, title: 1 }).lean()
  res.json({ facilities })
}

export async function createFacility(req, res) {
  res.status(201).json({ facility: await Facility.create(req.body) })
}

export async function updateFacility(req, res) {
  const facility = await Facility.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!facility) return res.status(404).json({ message: 'Facility not found.' })
  res.json({ facility })
}

export async function deleteFacility(req, res) {
  const facility = await Facility.findByIdAndDelete(req.params.id)
  if (!facility) return res.status(404).json({ message: 'Facility not found.' })
  res.status(204).end()
}
