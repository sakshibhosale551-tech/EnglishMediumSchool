import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2, Mail, MapPin, Phone } from '../components/icons'
import { Link } from 'react-router-dom'
import { initialClasses } from '../data'
import { galleryPreviewPhotos } from '../data/gallery'
import { defaultSchoolSettings, submitEnquiry, usePublicData } from '../lib/api'
import { PageHero, SectionTitle } from '../components/Shared'

const localPhoto = (id: string) => galleryPreviewPhotos.find((photo) => photo.id === id) ?? galleryPreviewPhotos[0]

export function AdmissionForm() {
  const [status, setStatus] = useState<{ kind: 'success' | 'error'; message: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const { data: classes } = usePublicData('/public/classes', initialClasses)
  const classOptions = classes.length > 0 ? classes : initialClasses

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus(null)
    setSubmitting(true)
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      const response = await submitEnquiry({
        studentName: String(form.get('studentName') ?? ''),
        parentName: String(form.get('parentName') ?? ''),
        phone: String(form.get('phone') ?? ''),
        email: String(form.get('email') ?? ''),
        classApplyingFor: String(form.get('classApplyingFor') ?? ''),
        message: String(form.get('message') ?? ''),
      })
      setStatus({ kind: 'success', message: response.message })
      formElement.reset()
    } catch (error) {
      setStatus({ kind: 'error', message: error instanceof Error ? error.message : 'We could not send your enquiry. Please try again.' })
    } finally {
      setSubmitting(false)
    }
  }

  return <form className="enquiry-form" onSubmit={handleSubmit}>
    <div className="form-grid">
      <label>Student’s name<input name="studentName" required autoComplete="name" placeholder="Your child's full name" maxLength={100} /></label>
      <label>Parent / guardian name<input name="parentName" required placeholder="Your full name" maxLength={100} /></label>
      <label>Contact number<input name="phone" type="tel" required autoComplete="tel" placeholder="Your contact number" pattern="\+?[0-9\x20\x28\x29\x2D]{7,20}" title="Enter digits, with an optional country code, spaces, parentheses, or hyphens." maxLength={20} /></label>
      <label>Email address<input name="email" type="email" required autoComplete="email" placeholder="Your email address" maxLength={160} /></label>
      <label className="form-wide">Class applying for<select name="classApplyingFor" required defaultValue=""><option value="" disabled>Select a class</option>{classOptions.map((item) => <option key={item._id ?? item.name} value={item.name}>{item.name}</option>)}</select></label>
      {classes.length === 0 && <p className="config-note form-wide">These are example class options. The school can update the actual offerings in the admin dashboard.</p>}
      <label className="form-wide">Anything you’d like us to know?<textarea name="message" rows={4} placeholder="Share a question or a little about your child…" maxLength={1500} /></label>
    </div>
    {status && <div className={`form-status ${status.kind}`} role="status">{status.kind === 'success' && <CheckCircle2 size={18} />}{status.message}</div>}
    <button className="button button-dark form-submit" type="submit" disabled={submitting}>{submitting ? 'Sending…' : 'Send admission enquiry'} <ArrowUpRight size={17} /></button>
    <p className="form-privacy">Your details are only used to respond to this enquiry.</p>
  </form>
}

export function AdmissionsPage() {
  return <><PageHero eyebrow="Your next little big step" title="A warm welcome starts right here." copy="Tell us a little about your family and we’ll be in touch to help you explore whether our school is the right fit." image={localPhoto('classroom-learning').src} /><section className="admissions-body section-wrap"><div className="admissions-aside"><SectionTitle eyebrow="Let's get to know you" title={<>Every bright beginning<br /><em>starts with a hello.</em></>} copy="Our team is happy to answer your questions, explain the process and arrange a visit." /><div className="admission-steps"><div><span>01</span><p><strong>Say hello</strong><small>Send us an enquiry with a few details.</small></p></div><div><span>02</span><p><strong>Let's connect</strong><small>We’ll get in touch to discuss the next steps.</small></p></div><div><span>03</span><p><strong>Come visit</strong><small>Meet the people and see the place for yourself.</small></p></div></div><p className="config-note">Admission availability and age criteria are confirmed directly by the school.</p></div><div className="admissions-form-card"><h2>Start a conversation</h2><p>All fields marked are needed so we can get back to you.</p><AdmissionForm /></div></section><section className="faq-strip"><span>Have a quick question?</span><Link to="/contact">Get in touch with us <ArrowUpRight size={16} /></Link></section></>
}

export function ContactPage() {
  const { data: settings } = usePublicData('/public/settings', defaultSchoolSettings)
  return <><PageHero eyebrow="We'd love to hear from you" title="Come say hello." copy="A question, a visit or just a little more information — we’re always happy to talk." image={localPhoto('campus-walkway').src} /><section className="contact-body section-wrap"><div className="contact-intro"><SectionTitle eyebrow="Get in touch" title={<>Good things begin<br /><em>with a conversation.</em></>} copy="Reach out to our school team using the editable contact details below. We’ll be glad to help." /><Link className="button button-dark" to="/admissions">Make an admission enquiry <ArrowUpRight size={16} /></Link></div><div className="contact-details"><div className="contact-detail"><span><MapPin size={20} /></span><div><small>Visit the school</small><strong>{settings.address || 'School address to be added'}</strong></div></div><div className="contact-detail"><span><Phone size={20} /></span><div><small>Call the school</small>{settings.phone ? <a href={`tel:${settings.phone}`}>{settings.phone}</a> : <strong>Phone number to be added</strong>}</div></div><div className="contact-detail"><span><Mail size={20} /></span><div><small>Write to us</small>{settings.email ? <a href={`mailto:${settings.email}`}>{settings.email}</a> : <strong>Email address to be added</strong>}</div></div><div className="contact-hours"><strong>School office hours</strong><p>{settings.officeHours || 'Office hours to be added'}</p></div></div></section></>
}
