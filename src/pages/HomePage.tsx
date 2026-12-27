import { useCallback, useEffect, useRef, useState } from 'react'
import heroCampusImage from '../assets/hero-campus.jpg'
import { ArrowDown, ArrowRight, ArrowUpRight, HeartHandshake, Sparkles } from '../components/icons'
import { Link } from 'react-router-dom'
import { activities, facilities, initialClasses, reasons, type SchoolClass } from '../data'
import { galleryPreviewPhotos } from '../data/gallery'
import { defaultSchoolSettings, usePublicData, type SchoolSettings } from '../lib/api'
import { Eyebrow, Reveal, SectionTitle, TextLink } from '../components/Shared'
import { handleImageError } from '../lib/image'

type SchoolImage = { _id?: string; url: string; altText?: string; title?: string }
type Teacher = { _id: string; name: string; role: string; photoUrl?: string }
type PublicTestimonial = { _id?: string; quote: string; name: string; role: string }
type Announcement = { _id: string; title: string; body: string }
type PublicFacility = { _id?: string; title: string; description: string }

const defaultHero = heroCampusImage
const localPhoto = (id: string) => galleryPreviewPhotos.find((photo) => photo.id === id) ?? galleryPreviewPhotos[0]

function AnimatedStat({ value }: { value: string }) {
  const target = Number(value)
  const canAnimate = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window
  const [current, setCurrent] = useState(() => canAnimate ? 0 : target)
  const elementRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = elementRef.current
    if (!element || !Number.isFinite(target)) return
    if (!canAnimate) return
    let frame = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      const start = performance.now()
      const step = (now: number) => {
        const progress = Math.min((now - start) / 900, 1)
        setCurrent(Math.round(target * (1 - Math.pow(1 - progress, 3))))
        if (progress < 1) frame = requestAnimationFrame(step)
      }
      frame = requestAnimationFrame(step)
      observer.disconnect()
    }, { threshold: 0.5 })
    observer.observe(element)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [target, canAnimate])

  return <strong ref={elementRef}>{String(current).padStart(value.length, '0')}</strong>
}

export function HomePage() {
  const [heroVideoFailed, setHeroVideoFailed] = useState(false)
  const [reducedMotion, setReducedMotion] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const heroVideoRef = useRef<HTMLVideoElement>(null)
  const classResource = usePublicData<SchoolClass[]>('/public/classes', initialClasses)
  const teacherResource = usePublicData<Teacher[]>('/public/teachers', [])
  const heroResource = usePublicData<SchoolImage[]>('/public/media/hero', [])
  const galleryResource = usePublicData<SchoolImage[]>('/public/media/gallery', galleryPreviewPhotos.map((photo) => ({ _id: photo.id, url: photo.src, altText: photo.alt, title: photo.title })))
  const testimonialResource = usePublicData<PublicTestimonial[]>('/public/testimonials', [])
  const announcementResource = usePublicData<Announcement[]>('/public/announcements', [])
  const facilityResource = usePublicData<PublicFacility[]>('/public/facilities', [])
  const settingsResource = usePublicData<SchoolSettings>('/public/settings', defaultSchoolSettings)
  const settings = settingsResource.data
  const classes = classResource.data.length > 0 ? classResource.data : initialClasses
  const teachers = teacherResource.data.slice(0, 3)
  const galleryImages = galleryResource.data.slice(0, 5)
  const visibleTestimonials = testimonialResource.data
  const heroImage = heroResource.data[0]?.url ?? defaultHero
  const previewNotice = [classResource.error, teacherResource.error, heroResource.error, galleryResource.error, testimonialResource.error, announcementResource.error, settingsResource.error, facilityResource.error].some(Boolean)
  const intro = settings.introduction || 'A considered education gives every young person the confidence to think independently, act with purpose and make a meaningful contribution.'
  const heroHeading = settings.heroHeading || 'Building bright futures, one child at a time.'
  const heroWords = heroHeading.split(/\s+/)
  const stats = [
    !classResource.error && classResource.data.length > 0 ? { value: String(classResource.data.length).padStart(2, '0'), label: 'learning stages' } : null,
    !teacherResource.error && teacherResource.data.length > 0 ? { value: String(teacherResource.data.length).padStart(2, '0'), label: 'educators' } : null,
    !galleryResource.error && galleryResource.data.length > 0 ? { value: String(galleryResource.data.length).padStart(2, '0'), label: 'school moments' } : null,
  ].filter((item): item is { value: string; label: string } => Boolean(item))
  const schoolFacilities = facilityResource.data.length > 0 ? facilityResource.data : facilities.slice(0, 4)

  const failHeroVideo = useCallback((error: unknown) => {
    console.error('[Homepage hero] Video unavailable; showing the poster fallback.', error)
    setHeroVideoFailed(true)
  }, [])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotionPreference = () => setReducedMotion(motionPreference.matches)
    motionPreference.addEventListener('change', updateMotionPreference)
    return () => motionPreference.removeEventListener('change', updateMotionPreference)
  }, [])

  useEffect(() => {
    if (reducedMotion || heroVideoFailed) return
    const video = heroVideoRef.current
    if (!video) return
    let active = true

    // Some embedded browsers and test DOMs do not return a Promise from play().
    void Promise.resolve().then(() => video.play()).catch((error: unknown) => {
      if (!active || (error instanceof DOMException && error.name === 'AbortError')) return
      failHeroVideo(error)
    })

    return () => { active = false }
  }, [failHeroVideo, heroVideoFailed, reducedMotion])

  return (
    <>
      <section className="hero luxury-hero">
        {!reducedMotion && !heroVideoFailed && <video ref={heroVideoRef} className="hero-video" autoPlay muted loop playsInline preload="none" poster={heroImage} aria-hidden="true" onError={(event) => failHeroVideo({ code: event.currentTarget.error?.code, message: event.currentTarget.error?.message, source: event.currentTarget.currentSrc || '/videos/homepage-hero.mp4' })}>
          <source src="/videos/homepage-hero.mp4" type="video/mp4" />
        </video>}
        {(reducedMotion || heroVideoFailed) && <img className="hero-image" src={heroImage} alt={heroResource.data[0]?.altText || 'A modern school campus framed by trees in daylight'} onError={handleImageError} fetchPriority="high" />}
        <div className="hero-overlay" />
        <div className="hero-grain" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-kicker"><span className="hero-kicker-icon"><Sparkles size={14} /></span> {settings.tagline || 'An education shaped around possibility'}</div>
          <h1 aria-label={heroHeading}>{heroWords.map((word, index) => <span className="hero-word" key={`${word}-${index}`} style={{ animationDelay: `${0.34 + index * 0.075}s`, marginRight: index < heroWords.length - 1 ? '0.22em' : undefined }} aria-hidden="true">{word}</span>)}</h1>
          <p>{settings.heroSubheading || intro}</p>
          <div className="hero-actions"><Link className="button button-yellow" to="/admissions">Begin your enquiry <ArrowUpRight size={17} /></Link><Link className="button button-glass" to="/about">Discover our school <ArrowRight size={17} /></Link></div>
        </div>
        <div className="hero-signature"><span className="hero-signature-line" /> An independent spirit. A global outlook.</div>
        <a className="hero-scroll" href="#welcome"><span>Scroll to discover</span><ArrowDown size={14} /></a>
        <div className="hero-index"><span>01</span> / 04</div>
      </section>

      <section className="welcome-section section-wrap" id="welcome" data-reveal>
        <div className="welcome-art" data-reveal-image>
          <div className="welcome-photo photo-main"><img src={localPhoto('classroom-learning').src} alt={localPhoto('classroom-learning').alt} loading="lazy" decoding="async" onError={handleImageError} /></div>
          <div className="welcome-photo photo-small"><img src={localPhoto('playground-activities').src} alt={localPhoto('playground-activities').alt} loading="lazy" decoding="async" onError={handleImageError} /></div>
          <div className="welcome-sticker"><span>✳</span><strong>Curiosity<br />with purpose</strong></div>
          <span className="doodle doodle-welcome" aria-hidden="true">✳</span>
        </div>
        <div className="welcome-copy">
          <Eyebrow>A school for what comes next</Eyebrow>
          <h2>Think boldly.<br /><em>Grow with purpose.</em></h2>
          <p className="lead-copy">An education with a wider view of the world, and a deeper understanding of every learner.</p>
          <p>{intro}</p>
          <div className="welcome-signoff"><span className="sign-line" /><span><strong>{settings.schoolName}</strong><small>{settings.tagline}</small></span></div>
          <TextLink to="/about">The school behind the promise</TextLink>
        </div>
      </section>

      {stats.length > 0 && <section className="stat-band" aria-label="School at a glance"><div className="section-wrap stat-band-inner">{stats.map((stat) => <div className="school-stat" key={stat.label}><AnimatedStat key={`${stat.value}-${stat.label}`} value={stat.value} /><span>{stat.label}</span></div>)}<p>Room to discover. Confidence to contribute.</p></div></section>}

      <section className="principal-feature" data-reveal>
        <div className="principal-feature-image" data-reveal-image><img src={localPhoto('library-reading').src} alt={localPhoto('library-reading').alt} loading="lazy" decoding="async" onError={handleImageError} /><span className="image-index">A note from our principal</span></div>
        <div className="principal-feature-copy"><Eyebrow light>Leadership with care</Eyebrow><span className="principal-mark" aria-hidden="true">“</span><blockquote>{settings.principalWelcome || 'Every learner deserves to be known, challenged and encouraged. We are committed to creating the conditions for each student to discover their strengths and find the confidence to use them.'}</blockquote><div className="principal-signoff"><span>{settings.schoolName}</span><TextLink to="/principal">Read the welcome</TextLink></div></div>
      </section>

      <section className="why-section philosophy-section">
        <div className="section-wrap">
          <SectionTitle eyebrow="Our philosophy" title={<>Character, curiosity<br /><em>and the courage to lead.</em></>} copy={settings.vision || 'We see education as the beginning of a lifelong relationship with ideas, people and the wider world.'} />
          <div className="reason-grid">{reasons.slice(0, 3).map((item, index) => <Reveal className={`reason-card reason-${item.color}`} key={item.title}><span className="reason-count">0{index + 1}</span><span className="reason-icon"><item.icon size={22} strokeWidth={1.7} /></span><h3>{item.title}</h3><p>{item.description}</p></Reveal>)}</div>
          {settings.mission && <p className="mission-line"><span>Our mission</span>{settings.mission}</p>}
        </div>
      </section>

      <section className="program-section section-wrap" data-reveal>
        <div className="program-heading"><SectionTitle eyebrow="Academic excellence" title={<>A strong foundation.<br /><em>An open horizon.</em></>} copy="Each stage is designed to deepen understanding, build confidence and keep the joy of discovery alive." /><TextLink to="/academics">Explore learning</TextLink></div>
        <div className="program-grid">{classes.slice(0, 6).map((program, index) => <Link className={`program-card program-${index + 1}`} key={program._id ?? program.name} to="/academics"><div className="program-top"><span className="program-number">{String(index + 1).padStart(2, '0')}</span><span className="program-arrow"><ArrowUpRight size={18} /></span></div><div><span className="program-age">{program.ageRange || 'A considered next step'}</span><h3>{program.name}</h3><p>{program.description}</p></div></Link>)}</div>
        {classResource.error && <div className="config-note">Preview learning stages are shown while school programmes are unavailable.</div>}
      </section>

      <section className="campus-section">
        <div className="campus-photo" data-reveal-image><img src={localPhoto('campus-walkway').src} alt={localPhoto('campus-walkway').alt} loading="lazy" decoding="async" onError={handleImageError} /><div className="campus-photo-caption">Space to think. Room to grow.</div></div>
        <div className="campus-content"><Eyebrow>Campus & community</Eyebrow><h2>Made for possibility.<br /><em>Built around people.</em></h2><p>Spaces that support focus, imagination, movement and the conversations that make a community.</p><div className="facility-list">{schoolFacilities.slice(0, 4).map((item, index) => <div className="facility-row" key={item.title}><span className="facility-row-number">{String(index + 1).padStart(2, '0')}</span><div><strong>{item.title}</strong><small>{item.description}</small></div><ArrowUpRight size={16} /></div>)}</div><TextLink to="/facilities">Explore our campus</TextLink></div>
      </section>

      <section className="activities-section section-wrap" data-reveal>
        <div className="activities-intro"><Eyebrow>Beyond the classroom</Eyebrow><h2>Find your voice.<br /><em>Find your people.</em></h2><p>Ideas take shape in studios, on the field, in performance and in every new question worth following.</p><TextLink to="/academics">Discover school life</TextLink></div>
        <div className="activities-list">{activities.map((activity, index) => <Link className={`activity-row activity-${index + 1}`} key={activity.label} to="/academics"><span className="activity-index">0{index + 1}</span><span className="activity-icon"><activity.icon size={22} /></span><strong>{activity.label}</strong><ArrowUpRight className="activity-arrow" size={16} /></Link>)}</div>
      </section>

      {teachers.length > 0 && <section className="home-teachers section-wrap" data-reveal><div className="home-teachers-copy"><span className="teacher-heart"><HeartHandshake size={23} /></span><Eyebrow>People who make the difference</Eyebrow><h2>High expectations.<br /><em>Deeply human.</em></h2><p>Meet the educators who bring care, knowledge and a sense of possibility to each school day.</p><TextLink to="/staff">Meet our educators</TextLink></div><div className="home-teacher-cards">{teachers.map((teacher) => <article className="home-teacher-card" key={teacher._id}>{teacher.photoUrl ? <img src={teacher.photoUrl} alt={teacher.name} loading="lazy" onError={handleImageError} /> : <div className="teacher-initials" aria-hidden="true">{teacher.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>}<div><small>{teacher.role}</small><strong>{teacher.name}</strong></div></article>)}</div></section>}

      {galleryImages.length > 0 && <section className="gallery-section">
        <div className="section-wrap gallery-wrap"><div className="gallery-heading"><SectionTitle eyebrow="The school, in moments" title={<>A life of learning<br /><em>in every frame.</em></>} copy="A glimpse of the people, places and ideas that shape our days." /><TextLink to="/gallery">Visit the gallery</TextLink></div><div className="gallery-grid" role="region" aria-label="School photo highlights. Scroll horizontally to explore." tabIndex={0}>{galleryImages.map((photo, index) => <Link className={`gallery-tile gallery-tile-${index + 1}`} key={photo._id ?? photo.url} to="/gallery"><img src={photo.url} alt={photo.altText || photo.title || 'A moment from school'} loading="lazy" onError={handleImageError} /><span><small>{String(index + 1).padStart(2, '0')}</small>{photo.title || photo.altText || 'School life'}<ArrowUpRight size={16} /></span></Link>)}</div></div>
      </section>}

      {visibleTestimonials.length > 0 && <section className="testimonial-section section-wrap"><div className="testimonial-top"><SectionTitle eyebrow="A community perspective" title={<>In their own<br /><em>words.</em></>} copy="A school is shaped by the trust and experience of its community." /><span className="testimonial-flower" aria-hidden="true">✳</span></div><div className="testimonial-grid">{visibleTestimonials.map((item, index) => <Reveal className={`testimonial-card testimonial-${index % 3 + 1}`} key={item._id ?? item.quote}><div className="quote-mark">“</div><p>{item.quote}</p><div className="testimonial-person"><span><strong>{item.name}</strong><small>{item.role}</small></span></div></Reveal>)}</div></section>}

      {announcementResource.data.length > 0 && <section className="announcement-strip section-wrap"><Eyebrow>From the school</Eyebrow><div>{announcementResource.data.slice(0, 2).map((item) => <article key={item._id}><strong>{item.title}</strong><p>{item.body}</p></article>)}</div></section>}

      <section className="admission-banner"><div className="banner-doodle" aria-hidden="true">✳</div><div className="banner-content"><Eyebrow light>A thoughtful next step</Eyebrow><h2>See what a school<br /><em>can make possible.</em></h2><p>Start a conversation with our admissions team and discover whether this is the right place for your family.</p><Link className="button button-yellow" to="/admissions">Enquire about admissions <ArrowUpRight size={17} /></Link></div><div className="banner-image" data-reveal-image><img src={localPhoto('creative-art').src} alt={localPhoto('creative-art').alt} loading="lazy" decoding="async" onError={handleImageError} /></div><span className="banner-star" aria-hidden="true">✦</span></section>
      {previewNotice && <p className="live-data-note" role="status">Some live school content could not be loaded. Preview content is shown where available.</p>}
    </>
  )
}
