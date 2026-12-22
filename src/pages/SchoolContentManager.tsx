import { useState, type FormEvent } from 'react'
import { CheckCircle2, Plus, Trash2, Upload, X } from '../components/icons'
import { defaultSchoolSettings, type SchoolSettings, apiRequest } from '../lib/api'
import { handleImageError, validateImageFile } from '../lib/image'

export type Teacher = {
  _id: string
  name: string
  role: string
  qualification?: string
  experienceYears?: number
  bio?: string
  photoUrl?: string
  photoPublicId?: string
  isDemo?: boolean
  published?: boolean
}
export type Announcement = { _id: string; title: string; body: string; publishedAt: string }
export type Testimonial = { _id: string; quote: string; name: string; role: string }
export type Facility = { _id: string; title: string; description: string }

export function TeacherManager({ teachers, token, onReload, onError }: {
  teachers: Teacher[]
  token: string
  onReload: () => Promise<void>
  onError: (message: string) => void
}) {
  const [editing, setEditing] = useState<Teacher | null>(null)
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    setMessage('')
    const experienceYears = Number(values.experienceYears)
    if (!Number.isInteger(experienceYears) || experienceYears < 0 || experienceYears > 60) {
      onError('Enter a whole number of experience years from 0 to 60.')
      return
    }
    setBusy('profile')
    try {
      await apiRequest(editing ? `/teachers/${editing._id}` : '/teachers', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify({ ...values, experienceYears, published: values.published === 'on' }),
      }, token)
      await onReload()
      setEditing(null)
      form.reset()
      setMessage(editing ? 'Teacher profile updated.' : 'Teacher profile added.')
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save teacher profile.')
    } finally {
      setBusy('')
    }
  }

  async function remove(teacher: Teacher) {
    if (!window.confirm(`Delete ${teacher.name}'s profile${teacher.photoPublicId ? ' and its managed photograph' : ''}? This cannot be undone.`)) return
    setMessage('')
    setBusy(teacher._id)
    try {
      await apiRequest(`/teachers/${teacher._id}`, { method: 'DELETE' }, token)
      await onReload()
      setMessage(`${teacher.name} was removed.`)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not delete teacher.')
    } finally {
      setBusy('')
    }
  }

  async function uploadPhoto(event: FormEvent<HTMLFormElement>, teacher: Teacher) {
    event.preventDefault()
    const form = event.currentTarget
    const file = new FormData(form).get('image')
    setMessage('')
    if (!(file instanceof File) || file.size === 0) {
      onError('Choose a teacher photo first.')
      return
    }
    setBusy(teacher._id)
    try {
      validateImageFile(file)
      await apiRequest(`/teachers/${teacher._id}/photo`, { method: 'POST', body: new FormData(form) }, token)
      await onReload()
      form.reset()
      setMessage(`${teacher.name}'s photo was uploaded.`)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not upload teacher photo.')
    } finally {
      setBusy('')
    }
  }

  async function removePhoto(teacher: Teacher) {
    setMessage('')
    setBusy(teacher._id)
    try {
      await apiRequest(`/teachers/${teacher._id}/photo`, { method: 'DELETE' }, token)
      await onReload()
      setMessage(`${teacher.name}'s photo was removed.`)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not remove teacher photo.')
    } finally {
      setBusy('')
    }
  }

  return <section className="admin-teachers-manager">
    <form className="admin-content-form admin-teacher-form" key={editing?._id ?? 'new-teacher'} onSubmit={(event) => void save(event)}>
      <h2>{editing ? 'Edit teacher profile' : 'Add a teacher'}</h2>
      <p>Profiles added here use the same school records shown on the public Teachers page.</p>
      <label>Full name<input name="name" defaultValue={editing?.name} required maxLength={100} /></label>
      <label>Professional designation<input name="role" defaultValue={editing?.role} required maxLength={100} /></label>
      <label>Educational qualification<input name="qualification" defaultValue={editing?.qualification} maxLength={200} placeholder="e.g. B.Sc., B.Ed." /></label>
      <label>Years of experience<input name="experienceYears" type="number" min="0" max="60" step="1" defaultValue={editing?.experienceYears ?? 0} required /></label>
      <label>Professional description<textarea name="bio" defaultValue={editing?.bio} rows={4} maxLength={800} /></label>
      <label className="admin-teacher-publish"><input name="published" type="checkbox" defaultChecked={editing?.published ?? true} /> Show this profile on the public Teachers page</label>
      <div className="admin-form-actions">
        <button className="button button-dark" disabled={busy !== ''}><Plus size={15} />{busy ? 'Saving…' : editing ? 'Save teacher profile' : 'Add teacher'}</button>
        {editing && <button className="admin-cancel" type="button" onClick={() => setEditing(null)}><X size={15} /> Cancel</button>}
      </div>
    </form>
    {message && <p className="admin-teacher-feedback" role="status">{message}</p>}
    <div className="admin-teacher-cards">{teachers.map((teacher) => <article className="admin-teacher-card" key={teacher._id}>
      {teacher.photoUrl
        ? <img src={teacher.photoUrl} alt={`${teacher.name} profile`} onError={handleImageError} />
        : <div className="admin-teacher-avatar" aria-hidden="true">{teacher.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>}
      <div className="admin-teacher-card-body">
        <span className="admin-teacher-role">{teacher.role}</span>
        <h3>{teacher.name}</h3>
        <p>{teacher.qualification || 'Qualification not provided'} · {teacher.experienceYears ?? 0} years experience</p>
        {teacher.bio && <p className="admin-teacher-description">{teacher.bio}</p>}
        <small className={`admin-teacher-status${teacher.published === false ? ' is-unpublished' : ''}`}>{teacher.published === false ? 'Unpublished' : 'Published'}</small>
        {teacher.isDemo && <small className="admin-demo-label">Demonstration profile · not verified staff</small>}
        <div className="admin-teacher-actions">
          <button type="button" onClick={() => { setEditing(teacher); setMessage('') }}>Edit profile</button>
          <form className="admin-inline-upload" onSubmit={(event) => void uploadPhoto(event, teacher)}>
            <label className="admin-photo-pick">Choose photo<input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/avif" aria-label={`Choose photo for ${teacher.name}`} /></label>
            <button type="submit" disabled={busy !== ''}><Upload size={14} /> Upload</button>
          </form>
          {teacher.photoUrl && <button type="button" onClick={() => void removePhoto(teacher)} disabled={busy !== ''}>Remove photo</button>}
          <button type="button" className="admin-teacher-delete" onClick={() => void remove(teacher)} disabled={busy !== ''}><Trash2 size={15} /> Delete</button>
        </div>
      </div>
    </article>)}</div>
    {teachers.length === 0 && <p className="admin-teacher-empty">No teacher profiles yet. Add one above or run the demonstration profile seed command.</p>}
  </section>
}

export function SettingsManager({ settings, token, onSaved, onError }: {
  settings: SchoolSettings
  token: string
  onSaved: (settings: SchoolSettings) => void
  onError: (message: string) => void
}) {
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    try {
      const response = await apiRequest<{ settings: SchoolSettings }>('/settings', {
        method: 'PUT',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      }, token)
      onSaved(response.settings)
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save school information.')
    }
  }

  return <form className="admin-content-form" key={JSON.stringify(settings)} onSubmit={(event) => void save(event)}>
    <h2>School information</h2>
    <p>These details appear on public pages. Leave contact fields blank until verified by the school.</p>
    <div className="admin-content-fields">
      <label>School name<input name="schoolName" defaultValue={settings.schoolName || defaultSchoolSettings.schoolName} required maxLength={120} /></label>
      <label>Tagline<input name="tagline" defaultValue={settings.tagline} maxLength={180} /></label>
      <label>Homepage heading<input name="heroHeading" defaultValue={settings.heroHeading} maxLength={180} /></label>
      <label>Homepage introduction<textarea name="heroSubheading" defaultValue={settings.heroSubheading} maxLength={500} rows={3} /></label>
      <label className="field-wide">School introduction<textarea name="introduction" defaultValue={settings.introduction} maxLength={2000} rows={4} /></label>
      <label className="field-wide">Vision statement<textarea name="vision" defaultValue={settings.vision} maxLength={1000} rows={3} /></label>
      <label className="field-wide">Mission statement<textarea name="mission" defaultValue={settings.mission} maxLength={1000} rows={3} /></label>
      <label className="field-wide">Principal's welcome message<textarea name="principalWelcome" defaultValue={settings.principalWelcome} maxLength={1500} rows={3} /></label>
      <label className="field-wide">School address<textarea name="address" defaultValue={settings.address} maxLength={500} rows={2} /></label>
      <label>Phone<input name="phone" type="tel" defaultValue={settings.phone} maxLength={30} /></label>
      <label>Email<input name="email" type="email" defaultValue={settings.email} maxLength={160} /></label>
      <label>Office hours<input name="officeHours" defaultValue={settings.officeHours} maxLength={300} /></label>
      <label>Facebook URL<input name="facebookUrl" type="url" defaultValue={settings.facebookUrl} maxLength={500} /></label>
      <label>Instagram URL<input name="instagramUrl" type="url" defaultValue={settings.instagramUrl} maxLength={500} /></label>
    </div>
    <button className="button button-dark" type="submit"><CheckCircle2 size={15} /> Save school information</button>
  </form>
}

export function AnnouncementManager({ announcements, token, onReload, onError }: {
  announcements: Announcement[]
  token: string
  onReload: () => Promise<void>
  onError: (message: string) => void
}) {
  const [editing, setEditing] = useState<Announcement | null>(null)
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    try {
      setBusy(true)
      await apiRequest(editing ? `/announcements/${editing._id}` : '/announcements', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(values),
      }, token)
      setEditing(null)
      form.reset()
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save announcement.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    try {
      await apiRequest(`/announcements/${id}`, { method: 'DELETE' }, token)
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not delete announcement.')
    }
  }

  return <section className="admin-content-manager">
    <form className="admin-content-form" key={editing?._id ?? 'new-announcement'} onSubmit={(event) => void save(event)}>
      <h2>{editing ? 'Edit announcement' : 'Add an announcement'}</h2>
      <label>Title<input name="title" defaultValue={editing?.title} required maxLength={160} /></label>
      <label>Details<textarea name="body" defaultValue={editing?.body} rows={4} required maxLength={2000} /></label>
      <div className="admin-form-actions"><button className="button button-dark" disabled={busy}><CheckCircle2 size={15} />{busy ? 'Saving…' : editing ? 'Save changes' : 'Publish announcement'}</button>{editing && <button className="admin-cancel" type="button" onClick={() => setEditing(null)}><X size={15} /> Cancel</button>}</div>
    </form>
    <div className="admin-list">{announcements.map((item) => <article key={item._id}><div><small>{new Date(item.publishedAt).toLocaleDateString()}</small><h3>{item.title}</h3><p>{item.body}</p></div><div className="admin-row-actions"><button onClick={() => setEditing(item)}>Edit</button><button aria-label={`Delete ${item.title}`} onClick={() => void remove(item._id)}><Trash2 size={17} /></button></div></article>)}{announcements.length === 0 && <p>No announcements yet.</p>}</div>
  </section>
}

export function TestimonialManager({ testimonials, token, onReload, onError }: {
  testimonials: Testimonial[]
  token: string
  onReload: () => Promise<void>
  onError: (message: string) => void
}) {
  const [editing, setEditing] = useState<Testimonial | null>(null)
  const [busy, setBusy] = useState(false)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const values = Object.fromEntries(new FormData(form))
    try {
      setBusy(true)
      await apiRequest(editing ? `/testimonials/${editing._id}` : '/testimonials', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(values),
      }, token)
      setEditing(null)
      form.reset()
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save testimonial.')
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    try {
      await apiRequest(`/testimonials/${id}`, { method: 'DELETE' }, token)
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not delete testimonial.')
    }
  }

  return <section className="admin-content-manager">
    <form className="admin-content-form" key={editing?._id ?? 'new-testimonial'} onSubmit={(event) => void save(event)}>
      <h2>{editing ? 'Edit testimonial' : 'Add a testimonial'}</h2>
      <label>Approved feedback<textarea name="quote" defaultValue={editing?.quote} rows={4} required maxLength={1200} /></label>
      <label>Name or attribution<input name="name" defaultValue={editing?.name} required maxLength={120} /></label>
      <label>Relationship / role<input name="role" defaultValue={editing?.role} required maxLength={120} /></label>
      <div className="admin-form-actions"><button className="button button-dark" disabled={busy}><Plus size={15} />{busy ? 'Saving…' : editing ? 'Save changes' : 'Add testimonial'}</button>{editing && <button className="admin-cancel" type="button" onClick={() => setEditing(null)}><X size={15} /> Cancel</button>}</div>
    </form>
    <div className="admin-list">{testimonials.map((item) => <article key={item._id}><div><h3>{item.name}</h3><small>{item.role}</small><p>{item.quote}</p></div><div className="admin-row-actions"><button onClick={() => setEditing(item)}>Edit</button><button aria-label={`Delete testimonial from ${item.name}`} onClick={() => void remove(item._id)}><Trash2 size={17} /></button></div></article>)}{testimonials.length === 0 && <p>No testimonials yet.</p>}</div>
  </section>
}

export function FacilityManager({ facilities, token, onReload, onError }: {
  facilities: Facility[]
  token: string
  onReload: () => Promise<void>
  onError: (message: string) => void
}) {
  const [editing, setEditing] = useState<Facility | null>(null)

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    try {
      await apiRequest(editing ? `/facilities/${editing._id}` : '/facilities', {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      }, token)
      setEditing(null)
      form.reset()
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not save facility.')
    }
  }

  async function remove(id: string) {
    try {
      await apiRequest(`/facilities/${id}`, { method: 'DELETE' }, token)
      await onReload()
    } catch (error) {
      onError(error instanceof Error ? error.message : 'Could not delete facility.')
    }
  }

  return <section className="admin-content-manager">
    <form className="admin-content-form" key={editing?._id ?? 'new-facility'} onSubmit={(event) => void save(event)}>
      <h2>{editing ? 'Edit facility' : 'Add a facility'}</h2>
      <label>Facility name<input name="title" defaultValue={editing?.title} required maxLength={120} /></label>
      <label>Description<textarea name="description" defaultValue={editing?.description} rows={4} required maxLength={600} /></label>
      <div className="admin-form-actions"><button className="button button-dark"><Plus size={15} />{editing ? 'Save facility' : 'Add facility'}</button>{editing && <button className="admin-cancel" type="button" onClick={() => setEditing(null)}><X size={15} /> Cancel</button>}</div>
    </form>
    <div className="admin-list">{facilities.map((facility) => <article key={facility._id}><div><h3>{facility.title}</h3><p>{facility.description}</p></div><div className="admin-row-actions"><button onClick={() => setEditing(facility)}>Edit</button><button aria-label={`Delete ${facility.title}`} onClick={() => void remove(facility._id)}><Trash2 size={17} /></button></div></article>)}{facilities.length === 0 && <p>No facilities added yet.</p>}</div>
  </section>
}
