import test from 'node:test'
import assert from 'node:assert/strict'
import { announcementSchema, enquirySchema, enquiryStatusSchema, facilitySchema, loginSchema, schoolClassSchema, schoolImageReplacementSchema, schoolImageSchema, schoolSettingsSchema, teacherSchema, testimonialSchema } from '../src/validation/schemas.js'

test('login validation trims and checks email and password lengths', () => {
  assert.deepEqual(loginSchema.safeParse({ email: '  admin@example.test ', password: 'a-long-password' }), {
    success: true,
    data: { email: 'admin@example.test', password: 'a-long-password' },
  })
  assert.equal(loginSchema.safeParse({ email: 'invalid', password: 'short' }).success, false)
})

test('admission validation requires bounded contact and student fields', () => {
  const result = enquirySchema.safeParse({ studentName: ' Student ', parentName: ' Parent ', phone: '+919876543210', email: 'parent@example.test', classApplyingFor: 'Nursery' })
  assert.equal(result.success, true)
  if (result.success) assert.deepEqual(result.data, { studentName: 'Student', parentName: 'Parent', phone: '+919876543210', email: 'parent@example.test', classApplyingFor: 'Nursery', message: '' })
  assert.equal(enquirySchema.safeParse({ studentName: ' ', parentName: '', phone: '123', email: 'invalid', classApplyingFor: '' }).success, false)
  assert.equal(enquirySchema.safeParse({ studentName: 's'.repeat(101), parentName: 'Parent', phone: '+919876543210', email: 'parent@example.test', classApplyingFor: 'Nursery' }).success, false)
})

test('teacher and class schemas accept safe optional fields and reject invalid URLs', () => {
  assert.equal(teacherSchema.safeParse({ name: 'Teacher', role: 'Primary', photoUrl: 'https://example.test/photo.jpg' }).success, true)
  assert.equal(teacherSchema.safeParse({ name: 'Teacher', role: 'Primary', photoUrl: 'javascript:alert(1)' }).success, false)
  assert.equal(teacherSchema.safeParse({ name: 'Teacher', role: 'Primary', qualification: 'B.Ed.', experienceYears: 5 }).success, true)
  assert.equal(teacherSchema.safeParse({ name: 'Teacher', role: 'Primary', experienceYears: '5' }).success, false)
  assert.equal(teacherSchema.safeParse({ name: 'Teacher', role: 'Primary', experienceYears: 61 }).success, false)
  const result = schoolClassSchema.safeParse({ name: 'Nursery', description: 'A welcoming early-years class.' })
  assert.equal(result.success, true)
  if (result.success) assert.equal(result.data.ageRange, '')
})

test('facility schema requires bounded names and descriptions', () => {
  assert.equal(facilitySchema.safeParse({ title: 'Library', description: 'A quiet place to read and explore.' }).success, true)
  assert.equal(facilitySchema.safeParse({ title: ' ', description: 'Room' }).success, false)
  assert.equal(facilitySchema.safeParse({ title: 'Library', description: 'x'.repeat(601) }).success, false)
})

test('image metadata schemas only accept supported collections and bounded accessible labels', () => {
  assert.equal(schoolImageSchema.safeParse({ category: 'gallery', title: 'Sports day', altText: 'Children playing outdoors' }).success, true)
  assert.equal(schoolImageSchema.safeParse({ category: 'unknown', altText: 'An image' }).success, false)
  assert.equal(schoolImageSchema.safeParse({ category: 'hero', altText: 'x' }).success, false)
  assert.equal(schoolImageReplacementSchema.safeParse({ title: 'New caption' }).success, true)
  assert.equal(schoolImageReplacementSchema.safeParse({ altText: 'x' }).success, false)
})

test('school settings allow empty contact fields but validate supplied contact details', () => {
  const settings = schoolSettingsSchema.safeParse({ schoolName: 'Example School' })
  assert.equal(settings.success, true)
  assert.equal(schoolSettingsSchema.safeParse({ schoolName: 'Example School', heroHeading: 'A bright beginning', heroSubheading: 'Make school days count.' }).success, true)
  assert.equal(schoolSettingsSchema.safeParse({ schoolName: 'Example School', email: 'not-an-email' }).success, false)
  assert.equal(schoolSettingsSchema.safeParse({ schoolName: 'Example School', instagramUrl: 'javascript:alert(1)' }).success, false)
})

test('announcements, testimonials and enquiry statuses are bounded and validated', () => {
  assert.equal(announcementSchema.safeParse({ title: 'School holiday', body: 'The school will be closed on the scheduled holiday.' }).success, true)
  assert.equal(announcementSchema.safeParse({ title: '', body: '' }).success, false)
  assert.equal(testimonialSchema.safeParse({ quote: 'Approved feedback.', name: 'Parent', role: 'Parent community' }).success, true)
  assert.equal(enquiryStatusSchema.safeParse({ status: 'contacted' }).success, true)
  assert.equal(enquiryStatusSchema.safeParse({ status: 'delete-everything' }).success, false)
})
