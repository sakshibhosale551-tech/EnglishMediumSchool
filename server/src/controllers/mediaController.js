import { SchoolImage } from '../models/SchoolImage.js'
import { Teacher } from '../models/Teacher.js'
import { HttpError } from '../errors.js'
import { requireValidImage } from '../middleware/imageUpload.js'

const imageFields = ['url', 'publicId', 'format', 'bytes', 'width', 'height']

function getStorage(req) {
  const storage = req.app.locals.mediaStorage
  if (!storage?.configured) throw new HttpError(503, 'Image storage is not configured.')
  return storage
}

async function uploadFile(storage, file, category) {
  requireValidImage(file)
  return storage.upload(file.buffer, { category })
}

async function deleteNewUpload(storage, publicId) {
  try { await storage.delete(publicId) }
  catch (error) { console.error('Could not clean up an uncommitted image upload:', error.name ?? 'Error') }
}

async function replaceSchoolImage(storage, image, file, fields = {}) {
  const previous = Object.fromEntries(imageFields.map((field) => [field, image[field]]))
  const uploaded = await uploadFile(storage, file, image.category)
  Object.assign(image, uploaded)
  for (const field of ['title', 'altText']) if (fields[field] !== undefined) image[field] = fields[field]
  try {
    await image.save()
  } catch (error) {
    await deleteNewUpload(storage, uploaded.publicId)
    throw error
  }

  if (previous.publicId && previous.publicId !== uploaded.publicId) {
    try {
      await storage.delete(previous.publicId)
    } catch (error) {
      Object.assign(image, previous)
      try { await image.save() }
      catch (rollbackError) { console.error('Could not roll back image metadata:', rollbackError.name ?? 'Error') }
      await deleteNewUpload(storage, uploaded.publicId)
      throw error
    }
  }
  return image
}

async function uploadSchoolImage(storage, input, file) {
  if (input.category === 'hero') {
    const existingHero = await SchoolImage.findOne({ slot: 'homepage-hero' })
    if (existingHero) return replaceSchoolImage(storage, existingHero, file, input)
  }
  const uploaded = await uploadFile(storage, file, input.category)
  try {
    return await SchoolImage.create({
      ...uploaded,
      category: input.category,
      slot: input.category === 'hero' ? 'homepage-hero' : undefined,
      title: input.title,
      altText: input.altText,
    })
  } catch (error) {
    await deleteNewUpload(storage, uploaded.publicId)
    throw error
  }
}

export async function listPublicImages(req, res) {
  const category = req.params.category
  const images = await SchoolImage.find({ category }).sort({ createdAt: -1 }).select('category title altText url publicId format bytes width height createdAt').lean()
  res.json({ images })
}

export async function listImages(req, res) {
  const category = req.query.category
  const filter = ['hero', 'gallery', 'facility'].includes(category) ? { category } : {}
  res.json({ images: await SchoolImage.find(filter).sort({ category: 1, createdAt: -1 }).lean() })
}

export async function uploadImage(req, res) {
  const storage = getStorage(req)
  const image = await uploadSchoolImage(storage, req.body, req.file)
  res.status(201).json({ image })
}

export async function replaceImage(req, res) {
  const storage = getStorage(req)
  const image = await SchoolImage.findById(req.params.id)
  if (!image) return res.status(404).json({ message: 'Image not found.' })
  const replaced = await replaceSchoolImage(storage, image, req.file, req.body)
  res.json({ image: replaced })
}

export async function deleteImage(req, res) {
  const storage = getStorage(req)
  const image = await SchoolImage.findById(req.params.id)
  if (!image) return res.status(404).json({ message: 'Image not found.' })
  const snapshot = image.toObject()
  await image.deleteOne()
  try {
    await storage.delete(snapshot.publicId)
  } catch (error) {
    try { await SchoolImage.create(snapshot) }
    catch (rollbackError) { console.error('Could not restore image metadata after deletion failure:', rollbackError.name ?? 'Error') }
    throw error
  }
  res.status(204).end()
}

export async function uploadTeacherPhoto(req, res) {
  const storage = getStorage(req)
  const teacher = await Teacher.findById(req.params.id)
  if (!teacher) return res.status(404).json({ message: 'Teacher not found.' })
  const uploaded = await uploadFile(storage, req.file, 'teacher')
  const previous = { photoUrl: teacher.photoUrl, photoPublicId: teacher.photoPublicId }
  teacher.photoUrl = uploaded.url
  teacher.photoPublicId = uploaded.publicId
  try {
    await teacher.save()
  } catch (error) {
    await deleteNewUpload(storage, uploaded.publicId)
    throw error
  }
  if (previous.photoPublicId) {
    try {
      await storage.delete(previous.photoPublicId)
    } catch (error) {
      teacher.photoUrl = previous.photoUrl
      teacher.photoPublicId = previous.photoPublicId
      try { await teacher.save() }
      catch (rollbackError) { console.error('Could not roll back teacher photo metadata:', rollbackError.name ?? 'Error') }
      await deleteNewUpload(storage, uploaded.publicId)
      throw error
    }
  }
  res.json({ teacher })
}

export async function deleteTeacherPhoto(req, res) {
  const storage = getStorage(req)
  const teacher = await Teacher.findById(req.params.id)
  if (!teacher) return res.status(404).json({ message: 'Teacher not found.' })
  const previous = { photoUrl: teacher.photoUrl, photoPublicId: teacher.photoPublicId }
  teacher.photoUrl = ''
  teacher.photoPublicId = ''
  await teacher.save()
  if (previous.photoPublicId) {
    try { await storage.delete(previous.photoPublicId) }
    catch (error) {
      teacher.photoUrl = previous.photoUrl
      teacher.photoPublicId = previous.photoPublicId
      await teacher.save()
      throw error
    }
  }
  res.status(204).end()
}
