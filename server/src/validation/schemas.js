function objectSchema(fields) {
  return {
    safeParse(input) {
      if (!input || typeof input !== 'object' || Array.isArray(input)) {
        return { success: false, error: { issues: [{ path: [], message: 'Expected a JSON object.' }] } }
      }
      const data = {}
      const issues = []

      for (const [name, rules] of Object.entries(fields)) {
        let value = input[name]
        if (value === undefined && 'defaultValue' in rules) value = rules.defaultValue
        if (value === undefined || value === null) {
          if (rules.required) issues.push({ path: [name], message: 'This field is required.' })
          continue
        }
        if (rules.type === 'number') {
          if (typeof value !== 'number' || !Number.isFinite(value) || (rules.integer && !Number.isInteger(value))) {
            issues.push({ path: [name], message: rules.integer ? 'Enter a whole number.' : 'Enter a valid number.' })
            continue
          }
          if (rules.min !== undefined && value < rules.min) issues.push({ path: [name], message: `Must be at least ${rules.min}.` })
          if (rules.max !== undefined && value > rules.max) issues.push({ path: [name], message: `Must be no more than ${rules.max}.` })
          data[name] = value
          continue
        }
        if (rules.type === 'boolean') {
          if (typeof value !== 'boolean') {
            issues.push({ path: [name], message: 'Expected true or false.' })
            continue
          }
          data[name] = value
          continue
        }
        if (typeof value !== 'string') {
          issues.push({ path: [name], message: 'Expected text.' })
          continue
        }
        if (rules.trim) value = value.trim()
        if (rules.required && value.length === 0) issues.push({ path: [name], message: 'This field is required.' })
        if (rules.min !== undefined && value.length < rules.min) issues.push({ path: [name], message: `Must be at least ${rules.min} characters.` })
        if (rules.max !== undefined && value.length > rules.max) issues.push({ path: [name], message: `Must be no more than ${rules.max} characters.` })
        if (rules.email && value !== '' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) issues.push({ path: [name], message: 'Enter a valid email address.' })
        if (rules.phone && !/^\+?[0-9 ()-]{7,20}$/.test(value)) issues.push({ path: [name], message: 'Enter a valid phone number.' })
        if (rules.url && value !== '') {
          try {
            const url = new URL(value)
            if (url.protocol !== 'http:' && url.protocol !== 'https:') throw new Error('Unsupported URL protocol.')
          } catch {
            issues.push({ path: [name], message: 'Enter a valid http or https URL.' })
          }
        }
        if (rules.values && !rules.values.includes(value)) issues.push({ path: [name], message: 'Choose a supported value.' })
        data[name] = value
      }

      return issues.length ? { success: false, error: { issues } } : { success: true, data }
    },
  }
}

export const loginSchema = objectSchema({
  email: { required: true, trim: true, email: true, max: 160 },
  password: { required: true, min: 8, max: 200 },
})

export const enquirySchema = objectSchema({
  studentName: { required: true, trim: true, min: 1, max: 100 },
  parentName: { required: true, trim: true, min: 1, max: 100 },
  phone: { required: true, trim: true, min: 7, max: 20, phone: true },
  email: { required: true, trim: true, email: true, max: 160 },
  classApplyingFor: { required: true, trim: true, min: 1, max: 80 },
  message: { max: 1500, defaultValue: '' },
})

export const teacherSchema = objectSchema({
  name: { required: true, trim: true, min: 1, max: 100 },
  role: { required: true, trim: true, min: 1, max: 100 },
  qualification: { max: 200, defaultValue: '' },
  experienceYears: { type: 'number', integer: true, min: 0, max: 60, defaultValue: 0 },
  bio: { max: 800, defaultValue: '' },
  photoUrl: { url: true, max: 500 },
  published: { type: 'boolean', defaultValue: true },
})

export const schoolClassSchema = objectSchema({
  name: { required: true, trim: true, min: 1, max: 80 },
  ageRange: { max: 60, defaultValue: '' },
  description: { required: true, trim: true, min: 1, max: 500 },
})

export const facilitySchema = objectSchema({
  title: { required: true, trim: true, min: 1, max: 120 },
  description: { required: true, trim: true, min: 1, max: 600 },
})

export const schoolImageSchema = objectSchema({
  category: { required: true, values: ['hero', 'gallery', 'facility'] },
  title: { trim: true, max: 120, defaultValue: '' },
  altText: { required: true, trim: true, min: 3, max: 300 },
})

export const schoolImageReplacementSchema = objectSchema({
  title: { trim: true, max: 120 },
  altText: { trim: true, min: 3, max: 300 },
})

export const schoolSettingsSchema = objectSchema({
  schoolName: { required: true, trim: true, min: 1, max: 120 },
  tagline: { trim: true, max: 180, defaultValue: '' },
  heroHeading: { trim: true, max: 180, defaultValue: '' },
  heroSubheading: { trim: true, max: 500, defaultValue: '' },
  introduction: { trim: true, max: 2000, defaultValue: '' },
  vision: { trim: true, max: 1000, defaultValue: '' },
  mission: { trim: true, max: 1000, defaultValue: '' },
  principalWelcome: { trim: true, max: 1500, defaultValue: '' },
  address: { trim: true, max: 500, defaultValue: '' },
  phone: { trim: true, max: 30, defaultValue: '' },
  email: { trim: true, email: true, max: 160, defaultValue: '' },
  officeHours: { trim: true, max: 300, defaultValue: '' },
  facebookUrl: { trim: true, url: true, max: 500, defaultValue: '' },
  instagramUrl: { trim: true, url: true, max: 500, defaultValue: '' },
})

export const announcementSchema = objectSchema({
  title: { required: true, trim: true, min: 1, max: 160 },
  body: { required: true, trim: true, min: 1, max: 2000 },
})

export const testimonialSchema = objectSchema({
  quote: { required: true, trim: true, min: 1, max: 1200 },
  name: { required: true, trim: true, min: 1, max: 120 },
  role: { required: true, trim: true, min: 1, max: 120 },
})

export const enquiryStatusSchema = objectSchema({
  status: { required: true, values: ['new', 'contacted', 'closed'] },
})
