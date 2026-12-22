import test from 'node:test'
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
test('API integration: health, enquiry validation and storage, admin auth, protected CRUD', { skip: !process.env.TEST_MONGODB_URI }, async (t) => {
  const mongoUri = process.env.TEST_MONGODB_URI
  const databaseName = new URL(mongoUri).pathname.replace(/^\//, '')
  assert.match(databaseName, /(^|[-_])test($|[-_])/i, 'TEST_MONGODB_URI must point to a database whose name includes "test"')

  const suffix = randomUUID()
  const email = `api-test-${suffix}@example.test`
  const password = `Api-Test-${randomBytes(18).toString('hex')}`
  const secret = randomBytes(48).toString('hex')
  process.env.JWT_SECRET = secret
  process.env.CLIENT_ORIGIN = 'http://localhost:5173'

  const [{ default: bcrypt }, { default: mongoose }, { createApp }, { Admin }, { Enquiry }, { Teacher }, { SchoolClass }, { Facility }, { SchoolImage }, { Announcement }, { Testimonial }, { SchoolSettings }] = await Promise.all([
    import('bcryptjs'),
    import('mongoose'),
    import('../src/app.js'),
    import('../src/models/Admin.js'),
    import('../src/models/Enquiry.js'),
    import('../src/models/Teacher.js'),
    import('../src/models/SchoolClass.js'),
    import('../src/models/Facility.js'),
    import('../src/models/SchoolImage.js'),
    import('../src/models/Announcement.js'),
    import('../src/models/Testimonial.js'),
    import('../src/models/SchoolSettings.js'),
  ])

  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 })
  const previousSettings = await SchoolSettings.findOne({ key: 'primary' }).lean()
  let uploadCount = 0
  let failNextUpload = false
  let failNextDelete = false
  const deletedPublicIds = []
  const mediaStorage = {
    configured: true,
    async upload(buffer, { category }) {
      if (failNextUpload) { failNextUpload = false; const error = new Error('Mock upload error'); error.status = 502; throw error }
      uploadCount += 1
      const publicId = `api-test/${category}/${suffix}-${uploadCount}`
      return { url: `https://images.example.test/${publicId}.png`, publicId, format: 'png', bytes: buffer.length, width: 1, height: 1 }
    },
    async delete(publicId) {
      if (failNextDelete) { failNextDelete = false; const error = new Error('Mock delete error'); error.status = 502; throw error }
      deletedPublicIds.push(publicId)
    },
  }
  const server = createApp({ mediaStorage }).listen(0, '127.0.0.1')
  await new Promise((resolve, reject) => {
    server.once('listening', resolve)
    server.once('error', reject)
  })
  const address = server.address()
  const api = `http://127.0.0.1:${address.port}/api`
  const insertedIds = { enquiries: [], teachers: [], classes: [], facilities: [], images: [], announcements: [], testimonials: [] }

  t.after(async () => {
    await Promise.all([
      Enquiry.deleteMany({ _id: { $in: insertedIds.enquiries } }),
      Teacher.deleteMany({ _id: { $in: insertedIds.teachers } }),
      SchoolClass.deleteMany({ _id: { $in: insertedIds.classes } }),
      Facility.deleteMany({ _id: { $in: insertedIds.facilities } }),
      SchoolImage.deleteMany({ _id: { $in: insertedIds.images } }),
      Announcement.deleteMany({ _id: { $in: insertedIds.announcements } }),
      Testimonial.deleteMany({ _id: { $in: insertedIds.testimonials } }),
      Admin.deleteOne({ email }),
    ])
    if (previousSettings) await SchoolSettings.replaceOne({ _id: previousSettings._id }, previousSettings)
    else await SchoolSettings.deleteOne({ key: 'primary' })
    await new Promise((resolve) => server.close(resolve))
    await mongoose.disconnect()
  })

  await Admin.create({ email, name: 'Temporary API Test Admin', passwordHash: await bcrypt.hash(password, 10) })

  const health = await fetch(`${api}/health`)
  assert.equal(health.status, 200)
  assert.deepEqual(await health.json(), { status: 'ok' })

  const invalidEnquiry = await fetch(`${api}/enquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
  assert.equal(invalidEnquiry.status, 400)
  assert.ok((await invalidEnquiry.json()).errors.length > 0)

  const malformedJson = await fetch(`${api}/enquiries`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' })
  assert.equal(malformedJson.status, 400)
  assert.equal((await malformedJson.json()).message, 'Request body must contain valid JSON.')

  const protectedWithoutToken = await fetch(`${api}/enquiries`)
  assert.equal(protectedWithoutToken.status, 401)
  const protectedWithBadToken = await fetch(`${api}/enquiries`, { headers: { Authorization: 'Bearer invalid-token' } })
  assert.equal(protectedWithBadToken.status, 401)

  const badLogin = await fetch(`${api}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'incorrect-password' }) })
  assert.equal(badLogin.status, 401)
  const login = await fetch(`${api}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
  assert.equal(login.status, 200)
  const loginData = await login.json()
  assert.ok(loginData.token)
  assert.equal(loginData.admin.email, email)
  const authHeaders = { Authorization: `Bearer ${loginData.token}`, 'Content-Type': 'application/json' }

  const createImageForm = (category, altText, name = 'test.png') => {
    const form = new FormData()
    form.append('category', category)
    form.append('altText', altText)
    form.append('title', 'Temporary API image')
    form.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])], { type: 'image/png' }), name)
    return form
  }
  const unauthorizedUpload = await fetch(`${api}/media`, { method: 'POST', body: createImageForm('gallery', 'Unauthenticated image') })
  assert.equal(unauthorizedUpload.status, 401)

  const invalidMimeForm = new FormData()
  invalidMimeForm.append('category', 'gallery'); invalidMimeForm.append('altText', 'Invalid file type')
  invalidMimeForm.append('image', new Blob(['not an image'], { type: 'text/plain' }), 'test.txt')
  const invalidMime = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: invalidMimeForm })
  assert.equal(invalidMime.status, 400)

  const invalidSignatureForm = new FormData()
  invalidSignatureForm.append('category', 'gallery'); invalidSignatureForm.append('altText', 'Incorrect file signature')
  invalidSignatureForm.append('image', new Blob(['not a png signature'], { type: 'image/png' }), 'spoofed.png')
  const invalidSignature = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: invalidSignatureForm })
  assert.equal(invalidSignature.status, 400)

  const oversizedForm = new FormData()
  oversizedForm.append('category', 'gallery'); oversizedForm.append('altText', 'Large image')
  oversizedForm.append('image', new Blob([Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(5 * 1024 * 1024)])], { type: 'image/png' }), 'large.png')
  const oversized = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: oversizedForm })
  assert.equal(oversized.status, 413)

  failNextUpload = true
  const failedUpload = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: createImageForm('gallery', 'Upload provider error') })
  assert.equal(failedUpload.status, 502)
  assert.equal((await failedUpload.json()).message, 'Mock upload error')

  const galleryUpload = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: createImageForm('gallery', 'Children in the school garden') })
  assert.equal(galleryUpload.status, 201)
  const galleryImage = (await galleryUpload.json()).image
  insertedIds.images.push(galleryImage._id)
  assert.ok(await SchoolImage.exists({ _id: galleryImage._id, url: galleryImage.url, publicId: galleryImage.publicId }))
  const galleryRead = await fetch(`${api}/public/media/gallery`)
  assert.equal(galleryRead.status, 200)
  assert.ok((await galleryRead.json()).images.some((image) => image._id === galleryImage._id))

  failNextDelete = true
  const rollbackForm = createImageForm('gallery', 'Failed replacement rollback')
  const failedReplacement = await fetch(`${api}/media/${galleryImage._id}`, { method: 'PUT', headers: { Authorization: `Bearer ${loginData.token}` }, body: rollbackForm })
  assert.equal(failedReplacement.status, 502)
  const preservedImage = await SchoolImage.findById(galleryImage._id).lean()
  assert.equal(preservedImage.publicId, galleryImage.publicId)

  const replacementForm = new FormData()
  replacementForm.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3])], { type: 'image/png' }), 'replacement.png')
  const replacement = await fetch(`${api}/media/${galleryImage._id}`, { method: 'PUT', headers: { Authorization: `Bearer ${loginData.token}` }, body: replacementForm })
  assert.equal(replacement.status, 200)
  const replacedImage = (await replacement.json()).image
  assert.notEqual(replacedImage.publicId, galleryImage.publicId)
  assert.ok(deletedPublicIds.includes(galleryImage.publicId))
  const deleteImage = await fetch(`${api}/media/${galleryImage._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${loginData.token}` } })
  assert.equal(deleteImage.status, 204)
  assert.ok(deletedPublicIds.includes(replacedImage.publicId))
  assert.equal(await SchoolImage.exists({ _id: galleryImage._id }), null)

  const heroOne = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: createImageForm('hero', 'Homepage hero one') })
  assert.equal(heroOne.status, 201)
  const heroImageOne = (await heroOne.json()).image
  insertedIds.images.push(heroImageOne._id)
  const heroTwo = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: createImageForm('hero', 'Homepage hero replacement') })
  assert.equal(heroTwo.status, 201)
  const heroImageTwo = (await heroTwo.json()).image
  assert.equal(heroImageTwo._id, heroImageOne._id)
  assert.notEqual(heroImageTwo.publicId, heroImageOne.publicId)
  assert.ok(deletedPublicIds.includes(heroImageOne.publicId))
  const publicHero = await fetch(`${api}/public/media/hero`)
  assert.equal((await publicHero.json()).images.length, 1)
  const deleteHero = await fetch(`${api}/media/${heroImageTwo._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${loginData.token}` } })
  assert.equal(deleteHero.status, 204)
  assert.ok(deletedPublicIds.includes(heroImageTwo.publicId))
  const facilityImage = await fetch(`${api}/media`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: createImageForm('facility', 'Library reading space') })
  assert.equal(facilityImage.status, 201)
  const facilityPhoto = (await facilityImage.json()).image
  insertedIds.images.push(facilityPhoto._id)
  const publicFacilities = await fetch(`${api}/public/media/facility`)
  assert.ok((await publicFacilities.json()).images.some((image) => image._id === facilityPhoto._id))

  const enquiryResponse = await fetch(`${api}/enquiries`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ studentName: 'Temporary Test Student', parentName: 'Temporary Test Guardian', phone: '+919876543210', email: `guardian-${suffix}@example.test`, classApplyingFor: 'Nursery', message: 'Temporary integration test' }),
  })
  assert.equal(enquiryResponse.status, 201)
  const enquiry = await enquiryResponse.json()
  insertedIds.enquiries.push(enquiry.enquiryId)

  const enquiryList = await fetch(`${api}/enquiries`, { headers: authHeaders })
  assert.equal(enquiryList.status, 200)
  const enquiries = await enquiryList.json()
  assert.ok(enquiries.enquiries.some((item) => item._id === enquiry.enquiryId))
  assert.ok(await Enquiry.exists({ _id: enquiry.enquiryId }), 'enquiry is persisted in MongoDB')
  const contactedEnquiry = await fetch(`${api}/enquiries/${enquiry.enquiryId}`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'contacted' }) })
  assert.equal(contactedEnquiry.status, 200)
  assert.equal((await contactedEnquiry.json()).enquiry.status, 'contacted')
  const invalidEnquiryStatus = await fetch(`${api}/enquiries/${enquiry.enquiryId}`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'invalid' }) })
  assert.equal(invalidEnquiryStatus.status, 400)

  const teacherResponse = await fetch(`${api}/teachers`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: 'Temporary Test Teacher', role: 'Test role', qualification: 'B.Ed.', experienceYears: 5, bio: 'A temporary test description.' }) })
  assert.equal(teacherResponse.status, 201)
  const teacher = await teacherResponse.json()
  insertedIds.teachers.push(teacher.teacher._id)
  assert.ok(await Teacher.exists({ _id: teacher.teacher._id }), 'teacher is persisted in MongoDB')
  assert.equal(teacher.teacher.experienceYears, 5)
  const teacherUpdate = await fetch(`${api}/teachers/${teacher.teacher._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ name: 'Updated Test Teacher', role: 'Updated test role', qualification: 'M.Ed.', experienceYears: 6, bio: 'Updated test description.' }) })
  assert.equal(teacherUpdate.status, 200)
  const updatedTeacher = (await teacherUpdate.json()).teacher
  assert.equal(updatedTeacher.name, 'Updated Test Teacher')
  assert.equal(updatedTeacher.qualification, 'M.Ed.')
  assert.equal(updatedTeacher.experienceYears, 6)
  const teacherPhotoForm = new FormData()
  teacherPhotoForm.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 4, 5])], { type: 'image/png' }), 'teacher.png')
  const teacherPhotoResponse = await fetch(`${api}/teachers/${teacher.teacher._id}/photo`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: teacherPhotoForm })
  assert.equal(teacherPhotoResponse.status, 200)
  const teacherWithPhoto = await teacherPhotoResponse.json()
  assert.ok(teacherWithPhoto.teacher.photoUrl)
  assert.ok(teacherWithPhoto.teacher.photoPublicId)
  const teacherPhotoId = teacherWithPhoto.teacher.photoPublicId
  const replacementTeacherForm = new FormData()
  replacementTeacherForm.append('image', new Blob([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 6, 7])], { type: 'image/png' }), 'teacher-replacement.png')
  const teacherPhotoReplacement = await fetch(`${api}/teachers/${teacher.teacher._id}/photo`, { method: 'POST', headers: { Authorization: `Bearer ${loginData.token}` }, body: replacementTeacherForm })
  assert.equal(teacherPhotoReplacement.status, 200)
  assert.ok(deletedPublicIds.includes(teacherPhotoId))
  const teacherPhotoDelete = await fetch(`${api}/teachers/${teacher.teacher._id}/photo`, { method: 'DELETE', headers: { Authorization: `Bearer ${loginData.token}` } })
  assert.equal(teacherPhotoDelete.status, 204)
  const teacherAfterPhotoDelete = await Teacher.findById(teacher.teacher._id).lean()
  assert.equal(teacherAfterPhotoDelete.photoUrl, '')
  assert.equal(teacherAfterPhotoDelete.photoPublicId, '')
  const publicTeachers = await fetch(`${api}/public/teachers`)
  assert.equal(publicTeachers.status, 200)
  const publicTeacher = (await publicTeachers.json()).teachers.find((item) => item._id === teacher.teacher._id)
  assert.equal(publicTeacher.name, 'Updated Test Teacher')
  assert.equal(publicTeacher.qualification, 'M.Ed.')
  assert.equal(publicTeacher.experienceYears, 6)
  assert.equal(publicTeacher.bio, 'Updated test description.')
  assert.equal('photoPublicId' in publicTeacher, false)

  const classResponse = await fetch(`${api}/classes`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ name: 'Temporary Test Class', ageRange: '5–6 years', description: 'Temporary integration test class' }) })
  assert.equal(classResponse.status, 201)
  const schoolClass = await classResponse.json()
  insertedIds.classes.push(schoolClass.schoolClass._id)
  assert.ok(await SchoolClass.exists({ _id: schoolClass.schoolClass._id }), 'class is persisted in MongoDB')
  const classUpdate = await fetch(`${api}/classes/${schoolClass.schoolClass._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ name: 'Updated Test Class', ageRange: '6–7 years', description: 'Updated integration test class' }) })
  assert.equal(classUpdate.status, 200)
  assert.equal((await classUpdate.json()).schoolClass.name, 'Updated Test Class')
  const publicClasses = await fetch(`${api}/public/classes`)
  assert.equal(publicClasses.status, 200)
  assert.ok((await publicClasses.json()).classes.some((item) => item._id === schoolClass.schoolClass._id))

  const facilityResponse = await fetch(`${api}/facilities`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ title: 'Temporary Test Facility', description: 'Temporary integration test facility.' }) })
  assert.equal(facilityResponse.status, 201)
  const createdFacility = await facilityResponse.json()
  insertedIds.facilities.push(createdFacility.facility._id)
  assert.ok(await Facility.exists({ _id: createdFacility.facility._id }), 'facility is persisted in MongoDB')
  const facilityUpdate = await fetch(`${api}/facilities/${createdFacility.facility._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ title: 'Updated Test Facility', description: 'Updated temporary facility.' }) })
  assert.equal(facilityUpdate.status, 200)
  const publicFacilityList = await fetch(`${api}/public/facilities`)
  assert.ok((await publicFacilityList.json()).facilities.some((item) => item.title === 'Updated Test Facility'))

  const settingsUpdate = await fetch(`${api}/settings`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ schoolName: `Test School ${suffix}` }) })
  assert.equal(settingsUpdate.status, 200)
  assert.equal((await settingsUpdate.json()).settings.schoolName, `Test School ${suffix}`)
  const publicSettings = await fetch(`${api}/public/settings`)
  assert.equal((await publicSettings.json()).settings.schoolName, `Test School ${suffix}`)

  const announcementResponse = await fetch(`${api}/announcements`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ title: 'Temporary API announcement', body: 'Temporary test-only announcement.' }) })
  assert.equal(announcementResponse.status, 201)
  const announcement = await announcementResponse.json()
  insertedIds.announcements.push(announcement.announcement._id)
  const publicAnnouncementResponse = await fetch(`${api}/public/announcements`)
  assert.ok((await publicAnnouncementResponse.json()).announcements.some((item) => item._id === announcement.announcement._id))
  const announcementUpdate = await fetch(`${api}/announcements/${announcement.announcement._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ title: 'Updated temporary announcement', body: 'Updated test-only announcement.' }) })
  assert.equal(announcementUpdate.status, 200)
  assert.equal((await announcementUpdate.json()).announcement.title, 'Updated temporary announcement')

  const testimonialResponse = await fetch(`${api}/testimonials`, { method: 'POST', headers: authHeaders, body: JSON.stringify({ quote: 'Temporary approved feedback.', name: 'Test parent', role: 'Parent' }) })
  assert.equal(testimonialResponse.status, 201)
  const testimonial = await testimonialResponse.json()
  insertedIds.testimonials.push(testimonial.testimonial._id)
  const publicTestimonialResponse = await fetch(`${api}/public/testimonials`)
  assert.ok((await publicTestimonialResponse.json()).testimonials.some((item) => item._id === testimonial.testimonial._id))
  const testimonialUpdate = await fetch(`${api}/testimonials/${testimonial.testimonial._id}`, { method: 'PUT', headers: authHeaders, body: JSON.stringify({ quote: 'Updated temporary feedback.', name: 'Test parent', role: 'Parent community' }) })
  assert.equal(testimonialUpdate.status, 200)
  assert.equal((await testimonialUpdate.json()).testimonial.quote, 'Updated temporary feedback.')

  const missingRoute = await fetch(`${api.replace(/\/api$/, '')}/does-not-exist`)
  assert.equal(missingRoute.status, 404)
  assert.deepEqual(await missingRoute.json(), { message: 'Route not found.' })
})
