import { Teacher } from '../models/Teacher.js'
import { SchoolClass } from '../models/SchoolClass.js'

export async function listPublicTeachers(req, res) {
  const teachers = await Teacher.find({ published: true }).sort({ name: 1 }).select('name role qualification experienceYears bio photoUrl isDemo').lean()
  res.json({ teachers })
}
export async function listTeachers(req, res) {
  res.json({ teachers: await Teacher.find().sort({ name: 1 }).lean() })
}
export async function createTeacher(req, res) {
  res.status(201).json({ teacher: await Teacher.create(req.body) })
}
export async function updateTeacher(req, res) {
  const teacher = await Teacher.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!teacher) return res.status(404).json({ message: 'Teacher not found.' })
  res.json({ teacher })
}
export async function deleteTeacher(req, res) {
  const teacher = await Teacher.findById(req.params.id)
  if (!teacher) return res.status(404).json({ message: 'Teacher not found.' })
  const snapshot = teacher.toObject()
  if (teacher.photoPublicId) {
    const storage = req.app.locals.mediaStorage
    if (!storage?.configured) return res.status(503).json({ message: 'Image storage is not configured.' })
  }
  await teacher.deleteOne()
  if (snapshot.photoPublicId) {
    try { await req.app.locals.mediaStorage.delete(snapshot.photoPublicId) }
    catch (error) {
      try { await Teacher.create(snapshot) }
      catch (rollbackError) { console.error('Could not restore teacher after photo deletion failure:', rollbackError.name ?? 'Error') }
      throw error
    }
  }
  res.status(204).end()
}
export async function listPublicClasses(req, res) {
  const classes = await SchoolClass.find({ published: true }).sort({ order: 1, name: 1 }).select('name ageRange description').lean()
  res.json({ classes })
}
export async function listClasses(req, res) {
  res.json({ classes: await SchoolClass.find().sort({ order: 1, name: 1 }).lean() })
}
export async function createClass(req, res) {
  res.status(201).json({ schoolClass: await SchoolClass.create(req.body) })
}
export async function updateClass(req, res) {
  const schoolClass = await SchoolClass.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
  if (!schoolClass) return res.status(404).json({ message: 'Class not found.' })
  res.json({ schoolClass })
}
export async function deleteClass(req, res) {
  const schoolClass = await SchoolClass.findByIdAndDelete(req.params.id)
  if (!schoolClass) return res.status(404).json({ message: 'Class not found.' })
  res.status(204).end()
}
