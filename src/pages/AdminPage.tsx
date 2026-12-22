import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import '../admin.css'
import { ArrowLeft, LogOut, Plus, Trash2, Upload } from '../components/icons'
import { handleImageError } from '../lib/image'
import { ApiError, apiRequest, defaultSchoolSettings, type SchoolSettings } from '../lib/api'
import { AnnouncementManager, FacilityManager, SettingsManager, TestimonialManager, type Announcement, type Facility, type Testimonial } from './SchoolContentManager'

type Teacher = { _id: string; name: string; role: string; bio?: string; photoUrl?: string; photoPublicId?: string }
type Enquiry = { _id: string; studentName: string; parentName: string; phone: string; email: string; classApplyingFor: string; message?: string; status: 'new' | 'contacted' | 'closed'; createdAt: string }
type ClassItem = { _id: string; name: string; ageRange: string; description: string }
type SchoolImage = { _id: string; category: 'hero' | 'gallery' | 'facility'; title: string; altText: string; url: string; publicId: string; bytes: number }
const TOKEN_KEY = 'school_admin_token'

const imageAccept = 'image/jpeg,image/png,image/webp,image/avif'
const maxImageBytes = 5 * 1024 * 1024

function validateImageFile(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/avif'].includes(file.type)) throw new Error('Choose a JPEG, PNG, WebP, or AVIF image.')
  if (file.size > maxImageBytes) throw new Error('Images must be 5 MB or smaller.')
}

function TeacherPhotoList({ teachers, token, onReload, onError, onUpdate, onDelete }: { teachers: Teacher[]; token: string; onReload: () => Promise<void>; onError: (message: string) => void; onUpdate: (event: FormEvent<HTMLFormElement>, teacher: Teacher) => Promise<void>; onDelete: (teacher: Teacher) => void }) {
  async function uploadPhoto(event: FormEvent<HTMLFormElement>, teacherId: string) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('image')
    if (!(file instanceof File) || file.size === 0) return onError('Choose a teacher photo first.')
    try { validateImageFile(file); await apiRequest(`/teachers/${teacherId}/photo`, { method: 'POST', body: new FormData(form) }, token); await onReload() }
    catch (error) { onError(error instanceof Error ? error.message : 'Could not upload teacher photo.') }
  }
  async function removePhoto(teacherId: string) {
    try { await apiRequest(`/teachers/${teacherId}/photo`, { method: 'DELETE' }, token); await onReload() }
    catch (error) { onError(error instanceof Error ? error.message : 'Could not delete teacher photo.') }
  }
  return <div className="admin-teacher-list">{teachers.map((teacher) => <article className="admin-teacher-row" key={teacher._id}>
    {teacher.photoUrl ? <img className="admin-teacher-preview" src={teacher.photoUrl} alt={`${teacher.name} profile`} onError={handleImageError} /> : <div className="admin-teacher-preview teacher-initials" aria-label="No photo uploaded">{teacher.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>}
    <div className="admin-teacher-info"><h3>{teacher.name}</h3><p>{teacher.role}</p><details className="admin-edit-details"><summary>Edit profile</summary><form className="admin-edit-form" onSubmit={(event) => void onUpdate(event, teacher)}><input name="name" aria-label="Teacher name" defaultValue={teacher.name} required maxLength={100} /><input name="role" aria-label="Teacher role" defaultValue={teacher.role} required maxLength={100} /><input name="photoUrl" aria-label="Photo URL" type="url" defaultValue={teacher.photoUrl?.startsWith('http') ? teacher.photoUrl : ''} /><textarea name="bio" aria-label="Teacher introduction" defaultValue={teacher.bio} maxLength={800} /><button className="button button-small button-dark">Save profile</button></form></details></div>
    <form className="admin-inline-upload" onSubmit={(event) => void uploadPhoto(event, teacher._id)}><input name="image" type="file" accept={imageAccept} required aria-label={`Choose photo for ${teacher.name}`} /><button className="button button-small button-dark"><Upload size={14} /> Replace photo</button></form>
    {teacher.photoUrl && <button className="admin-image-delete" onClick={() => void removePhoto(teacher._id)} aria-label={`Delete ${teacher.name} photo`}><Trash2 size={17} /></button>}
    <button className="admin-image-delete" onClick={() => onDelete(teacher)} aria-label={`Delete teacher ${teacher.name}`}><Trash2 size={17} /></button>
  </article>)}</div>
}

function SchoolMediaManager({ images, token, onReload, onError }: { images: SchoolImage[]; token: string; onReload: () => Promise<void>; onError: (message: string) => void }) {
  const [category, setCategory] = useState<SchoolImage['category']>('gallery')
  const [busy, setBusy] = useState(false)
  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('image')
    if (!(file instanceof File) || file.size === 0) return onError('Choose an image first.')
    try {
      validateImageFile(file); setBusy(true)
      await apiRequest('/media', { method: 'POST', body: new FormData(form) }, token)
      form.reset(); setCategory('gallery'); await onReload()
    } catch (error) { onError(error instanceof Error ? error.message : 'Could not upload image.') }
    finally { setBusy(false) }
  }
  async function replace(imageId: string, file: File) {
    try {
      validateImageFile(file); setBusy(true)
      const data = new FormData(); data.append('image', file)
      await apiRequest(`/media/${imageId}`, { method: 'PUT', body: data }, token); await onReload()
    } catch (error) { onError(error instanceof Error ? error.message : 'Could not replace image.') }
    finally { setBusy(false) }
  }
  async function remove(imageId: string) {
    try { setBusy(true); await apiRequest(`/media/${imageId}`, { method: 'DELETE' }, token); await onReload() }
    catch (error) { onError(error instanceof Error ? error.message : 'Could not delete image.') }
    finally { setBusy(false) }
  }
  const visibleImages = images.filter((image) => image.category === category)
  return <section className="admin-media-manager">
    <form className="admin-media-upload" onSubmit={(event) => void upload(event)}>
      <h2>{category === 'hero' ? 'Homepage hero banner' : category === 'facility' ? 'Facility images' : 'School gallery'}</h2>
      <label>Image collection<select name="category" value={category} onChange={(event) => setCategory(event.target.value as SchoolImage['category'])}><option value="hero">Homepage hero</option><option value="gallery">Gallery</option><option value="facility">Facilities</option></select></label>
      <label>Image title<input name="title" maxLength={120} placeholder="Optional caption" /></label>
      <label>Alternative text<input name="altText" required minLength={3} maxLength={300} placeholder="Describe the image for visitors" /></label>
      <label>Choose image (JPEG, PNG, WebP, AVIF; max 5 MB)<input name="image" type="file" accept={imageAccept} required /></label>
      <button className="button button-dark" disabled={busy}><Upload size={15} />{busy ? 'Saving…' : category === 'hero' && visibleImages.length ? 'Replace homepage hero' : 'Upload image'}</button>
    </form>
    <div className="admin-media-grid">{visibleImages.map((image) => <article className="admin-media-card" key={image._id}>
      <img src={image.url} alt={image.altText} onError={handleImageError} />
      <div className="admin-media-caption"><strong>{image.title || image.altText}</strong><small>{(image.bytes / 1024).toFixed(0)} KB</small></div>
      <div className="admin-media-actions"><label className="button button-small button-dark">Replace<input type="file" accept={imageAccept} disabled={busy} aria-label={`Replace ${image.title || image.altText}`} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file) void replace(image._id, file); event.currentTarget.value = '' }} /></label><button className="admin-image-delete" disabled={busy} onClick={() => void remove(image._id)} aria-label={`Delete ${image.title || image.altText}`}><Trash2 size={16} /></button></div>
    </article>)}</div>
    {visibleImages.length === 0 && <p className="admin-media-empty">No {category === 'hero' ? 'homepage hero' : category} images uploaded yet.</p>}
  </section>
}

export function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? '')
  const [error, setError] = useState('')
  const [teachers, setTeachers] = useState<Teacher[]>([])
  const [enquiries, setEnquiries] = useState<Enquiry[]>([])
  const [classes, setClasses] = useState<ClassItem[]>([])
  const [images, setImages] = useState<SchoolImage[]>([])
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const [settings, setSettings] = useState<SchoolSettings>(defaultSchoolSettings)
  const [facilities, setFacilities] = useState<Facility[]>([])
  const [tab, setTab] = useState<'enquiries' | 'school' | 'teachers' | 'classes' | 'facilities' | 'images' | 'announcements' | 'testimonials'>('enquiries')

  async function loadDashboard(authToken: string) {
    try {
      const [teacherData, enquiryData, classData, imageData, settingsData, announcementData, testimonialData, facilityData] = await Promise.all([
        apiRequest<{ teachers: Teacher[] }>('/teachers', {}, authToken),
        apiRequest<{ enquiries: Enquiry[] }>('/enquiries', {}, authToken),
        apiRequest<{ classes: ClassItem[] }>('/classes', {}, authToken),
        apiRequest<{ images: SchoolImage[] }>('/media', {}, authToken),
        apiRequest<{ settings: SchoolSettings }>('/public/settings', {}, authToken),
        apiRequest<{ announcements: Announcement[] }>('/announcements', {}, authToken),
        apiRequest<{ testimonials: Testimonial[] }>('/testimonials', {}, authToken),
        apiRequest<{ facilities: Facility[] }>('/facilities', {}, authToken),
      ])
      setTeachers(teacherData.teachers); setEnquiries(enquiryData.enquiries); setClasses(classData.classes); setImages(imageData.images); setSettings(settingsData.settings); setAnnouncements(announcementData.announcements); setTestimonials(testimonialData.testimonials); setFacilities(facilityData.facilities); setError('')
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) { sessionStorage.removeItem(TOKEN_KEY); setToken('') }
      setError(err instanceof Error ? err.message : 'Could not load the dashboard.')
    }
  }
  useEffect(() => {
    if (!token) return
    let active = true
    Promise.all([
      apiRequest<{ teachers: Teacher[] }>('/teachers', {}, token),
      apiRequest<{ enquiries: Enquiry[] }>('/enquiries', {}, token),
      apiRequest<{ classes: ClassItem[] }>('/classes', {}, token),
      apiRequest<{ images: SchoolImage[] }>('/media', {}, token),
      apiRequest<{ settings: SchoolSettings }>('/public/settings', {}, token),
      apiRequest<{ announcements: Announcement[] }>('/announcements', {}, token),
      apiRequest<{ testimonials: Testimonial[] }>('/testimonials', {}, token),
      apiRequest<{ facilities: Facility[] }>('/facilities', {}, token),
    ]).then(([teacherData, enquiryData, classData, imageData, settingsData, announcementData, testimonialData, facilityData]) => {
      if (!active) return
      setTeachers(teacherData.teachers); setEnquiries(enquiryData.enquiries); setClasses(classData.classes); setImages(imageData.images); setSettings(settingsData.settings); setAnnouncements(announcementData.announcements); setTestimonials(testimonialData.testimonials); setFacilities(facilityData.facilities); setError('')
    }).catch((err: unknown) => {
      if (!active) return
      if (err instanceof ApiError && err.status === 401) { sessionStorage.removeItem(TOKEN_KEY); setToken('') }
      setError(err instanceof Error ? err.message : 'Could not load the dashboard.')
    })
    return () => { active = false }
  }, [token])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    try {
      const response = await apiRequest<{ token: string }>('/auth/login', { method: 'POST', body: JSON.stringify({ email: form.get('email'), password: form.get('password') }) })
      sessionStorage.setItem(TOKEN_KEY, response.token); setToken(response.token)
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to sign in.') }
  }
  async function addTeacher(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement)
    try { await apiRequest('/teachers', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) }, token); formElement.reset(); await loadDashboard(token) }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to add teacher.') }
  }
  async function updateTeacher(event: FormEvent<HTMLFormElement>, teacher: Teacher) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try { await apiRequest(`/teachers/${teacher._id}`, { method: 'PUT', body: JSON.stringify(Object.fromEntries(form)) }, token); await loadDashboard(token) }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to update teacher.') }
  }
  async function addClass(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const formElement = event.currentTarget; const form = new FormData(formElement)
    try { await apiRequest('/classes', { method: 'POST', body: JSON.stringify(Object.fromEntries(form)) }, token); formElement.reset(); await loadDashboard(token) }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to add class.') }
  }
  async function updateClass(event: FormEvent<HTMLFormElement>, item: ClassItem) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    try { await apiRequest(`/classes/${item._id}`, { method: 'PUT', body: JSON.stringify(Object.fromEntries(form)) }, token); await loadDashboard(token) }
    catch (err) { setError(err instanceof Error ? err.message : 'Unable to update class.') }
  }
  async function removeItem(path: string) { try { await apiRequest(path, { method: 'DELETE' }, token); await loadDashboard(token) } catch (err) { setError(err instanceof Error ? err.message : 'Unable to delete item.') } }
  async function updateEnquiryStatus(id: string, status: Enquiry['status']) { try { await apiRequest(`/enquiries/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) }, token); await loadDashboard(token) } catch (err) { setError(err instanceof Error ? err.message : 'Unable to update enquiry.') } }
  function signOut() { sessionStorage.removeItem(TOKEN_KEY); setToken(''); setTeachers([]); setEnquiries([]); setClasses([]); setImages([]); setAnnouncements([]); setTestimonials([]) }

  return <div className="admin-page">
    <header className="admin-header"><Link to="/" className="text-link"><ArrowLeft size={16} /> Back to website</Link><strong>School administrator</strong>{token && <button onClick={signOut}><LogOut size={15} /> Sign out</button>}</header>
    {!token ? <form className="admin-login" onSubmit={signIn}><span className="eyebrow">Private area</span><h1>Welcome back.</h1><p>Sign in to manage admissions and school information.</p><label>Email<input name="email" type="email" required autoComplete="username" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label>{error && <p className="admin-error" role="alert">{error}</p>}<button className="button button-dark">Sign in</button><small>Create the first administrator using the API bootstrap instructions in README.</small></form> :
      <main className="admin-main">
        <h1>School dashboard</h1><p>Manage school information, admissions, people, classes and images.</p>{error && <p className="admin-error" role="alert">{error}</p>}
        <div className="admin-tabs">{(['enquiries', 'school', 'teachers', 'classes', 'facilities', 'images', 'announcements', 'testimonials'] as const).map((item) => <button className={tab === item ? 'selected' : ''} key={item} onClick={() => setTab(item)}>{item === 'school' ? 'School info' : item[0].toUpperCase() + item.slice(1)}{item === 'enquiries' ? ` (${enquiries.length})` : ''}</button>)}</div>
        {tab === 'enquiries' && <section className="admin-list">{enquiries.length ? enquiries.map((item) => <article key={item._id}><div><small>{new Date(item.createdAt).toLocaleDateString()} · {item.status}</small><h3>{item.studentName} · {item.classApplyingFor}</h3><p>Parent: {item.parentName} · <a href={`tel:${item.phone}`}>{item.phone}</a> · <a href={`mailto:${item.email}`}>{item.email}</a></p>{item.message && <p>{item.message}</p>}<label className="admin-status">Enquiry status<select value={item.status} onChange={(event) => void updateEnquiryStatus(item._id, event.target.value as Enquiry['status'])}><option value="new">New</option><option value="contacted">Contacted</option><option value="closed">Closed</option></select></label></div><button aria-label={`Delete enquiry from ${item.parentName}`} onClick={() => void removeItem(`/enquiries/${item._id}`)}><Trash2 size={17} /></button></article>) : <p>No admission enquiries yet.</p>}</section>}
        {tab === 'school' && <SettingsManager settings={settings} token={token} onSaved={(updated) => { setSettings(updated); setError('') }} onError={setError} />}
        {tab === 'teachers' && <><form className="admin-add-form" onSubmit={addTeacher}><input name="name" placeholder="Teacher name" required maxLength={100} /><input name="role" placeholder="Role / subject" required maxLength={100} /><input name="bio" placeholder="Short introduction (optional)" maxLength={800} /><button className="button button-dark"><Plus size={15} /> Add teacher</button></form><TeacherPhotoList teachers={teachers} token={token} onReload={() => loadDashboard(token)} onError={setError} onUpdate={updateTeacher} onDelete={(teacher) => void removeItem(`/teachers/${teacher._id}`)} /></>}
        {tab === 'classes' && <><form className="admin-add-form" onSubmit={addClass}><input name="name" placeholder="Class name" required maxLength={80} /><input name="ageRange" placeholder="Age range" maxLength={60} /><input name="description" placeholder="Description" required maxLength={500} /><button className="button button-dark"><Plus size={15} /> Add class</button></form><div className="admin-list">{classes.map((item) => <article key={item._id}><div><h3>{item.name}</h3><p>{item.ageRange} · {item.description}</p><details className="admin-edit-details"><summary>Edit class</summary><form className="admin-edit-form" onSubmit={(event) => void updateClass(event, item)}><input name="name" aria-label="Class name" defaultValue={item.name} required maxLength={80} /><input name="ageRange" aria-label="Class age range" defaultValue={item.ageRange} maxLength={60} /><textarea name="description" aria-label="Class description" defaultValue={item.description} required maxLength={500} /><button className="button button-small button-dark">Save class</button></form></details></div><button aria-label={`Delete ${item.name}`} onClick={() => void removeItem(`/classes/${item._id}`)}><Trash2 size={17} /></button></article>)}</div></>}
        {tab === 'facilities' && <FacilityManager facilities={facilities} token={token} onReload={() => loadDashboard(token)} onError={setError} />}
        {tab === 'images' && <SchoolMediaManager images={images} token={token} onReload={() => loadDashboard(token)} onError={setError} />}
        {tab === 'announcements' && <AnnouncementManager announcements={announcements} token={token} onReload={() => loadDashboard(token)} onError={setError} />}
        {tab === 'testimonials' && <TestimonialManager testimonials={testimonials} token={token} onReload={() => loadDashboard(token)} onError={setError} />}
      </main>}
  </div>
}
