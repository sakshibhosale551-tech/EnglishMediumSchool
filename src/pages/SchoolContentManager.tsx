import { useState, type FormEvent } from 'react'
import { CheckCircle2, Plus, Trash2, X } from '../components/icons'
import { defaultSchoolSettings, type SchoolSettings, apiRequest } from '../lib/api'

export type Announcement = { _id: string; title: string; body: string; publishedAt: string }
export type Testimonial = { _id: string; quote: string; name: string; role: string }
export type Facility = { _id: string; title: string; description: string }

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
