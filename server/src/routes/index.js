import { Router } from 'express'
import { login } from '../controllers/authController.js'
import { createEnquiry, deleteEnquiry, listEnquiries, updateEnquiryStatus } from '../controllers/enquiryController.js'
import { createClass, createTeacher, deleteClass, deleteTeacher, listClasses, listPublicClasses, listPublicTeachers, listTeachers, updateClass, updateTeacher } from '../controllers/schoolController.js'
import { createAnnouncement, createTestimonial, deleteAnnouncement, deleteTestimonial, getPublicSettings, listAnnouncements, listPublicAnnouncements, listPublicTestimonials, listTestimonials, updateAnnouncement, updateSettings, updateTestimonial } from '../controllers/contentController.js'
import { requireAdmin } from '../middleware/auth.js'
import { createFacility, deleteFacility, listFacilities, listPublicFacilities, updateFacility } from '../controllers/facilityController.js'
import { validate } from '../middleware/validate.js'
import { imageUpload } from '../middleware/imageUpload.js'
import { deleteImage, deleteTeacherPhoto, listImages, listPublicImages, replaceImage, uploadImage, uploadTeacherPhoto } from '../controllers/mediaController.js'
import { announcementSchema, enquirySchema, enquiryStatusSchema, facilitySchema, loginSchema, schoolClassSchema, schoolImageReplacementSchema, schoolImageSchema, schoolSettingsSchema, teacherSchema, testimonialSchema } from '../validation/schemas.js'
import { createAdminApiLimiter, createAdminUploadLimiter, createPublicEnquiryLimiter } from '../middleware/rateLimits.js'

const router = Router()
const validateId = (req, res, next) => {
  if (!/^[a-f\d]{24}$/i.test(req.params.id)) return res.status(400).json({ message: 'Invalid record ID.' })
  next()
}

router.post('/auth/login', validate(loginSchema), login)
router.post('/enquiries', createPublicEnquiryLimiter(), validate(enquirySchema), createEnquiry)
router.get('/public/teachers', listPublicTeachers)
router.get('/public/classes', listPublicClasses)
router.get('/public/facilities', listPublicFacilities)
router.get('/public/media/:category', (req, res, next) => {
  if (!['hero', 'gallery', 'facility'].includes(req.params.category)) return res.status(404).json({ message: 'Image collection not found.' })
  next()
}, listPublicImages)
router.get('/public/settings', getPublicSettings)
router.get('/public/announcements', listPublicAnnouncements)
router.get('/public/testimonials', listPublicTestimonials)
router.use(requireAdmin, createAdminApiLimiter())
router.get('/enquiries', listEnquiries)
router.patch('/enquiries/:id', validateId, validate(enquiryStatusSchema), updateEnquiryStatus)
router.delete('/enquiries/:id', validateId, deleteEnquiry)
router.get('/teachers', listTeachers)
router.post('/teachers', validate(teacherSchema), createTeacher)
router.put('/teachers/:id', validateId, validate(teacherSchema), updateTeacher)
router.post('/teachers/:id/photo', createAdminUploadLimiter(), validateId, imageUpload.single('image'), uploadTeacherPhoto)
router.delete('/teachers/:id/photo', validateId, deleteTeacherPhoto)
router.delete('/teachers/:id', validateId, deleteTeacher)
router.get('/media', listImages)
router.post('/media', createAdminUploadLimiter(), imageUpload.single('image'), validate(schoolImageSchema), uploadImage)
router.put('/media/:id', createAdminUploadLimiter(), validateId, imageUpload.single('image'), validate(schoolImageReplacementSchema), replaceImage)
router.delete('/media/:id', validateId, deleteImage)
router.get('/classes', listClasses)
router.post('/classes', validate(schoolClassSchema), createClass)
router.put('/classes/:id', validateId, validate(schoolClassSchema), updateClass)
router.delete('/classes/:id', validateId, deleteClass)
router.get('/facilities', listFacilities)
router.post('/facilities', validate(facilitySchema), createFacility)
router.put('/facilities/:id', validateId, validate(facilitySchema), updateFacility)
router.delete('/facilities/:id', validateId, deleteFacility)
router.put('/settings', validate(schoolSettingsSchema), updateSettings)
router.get('/announcements', listAnnouncements)
router.post('/announcements', validate(announcementSchema), createAnnouncement)
router.put('/announcements/:id', validateId, validate(announcementSchema), updateAnnouncement)
router.delete('/announcements/:id', validateId, deleteAnnouncement)
router.get('/testimonials', listTestimonials)
router.post('/testimonials', validate(testimonialSchema), createTestimonial)
router.put('/testimonials/:id', validateId, validate(testimonialSchema), updateTestimonial)
router.delete('/testimonials/:id', validateId, deleteTestimonial)

export default router
