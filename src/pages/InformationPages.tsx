import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, HeartHandshake, Lightbulb, ShieldCheck, X } from '../components/icons'
import { Link } from 'react-router-dom'
import { facilities, initialClasses, type SchoolClass } from '../data'
import { galleryCategories, galleryPreviewPhotos, type GalleryCategory } from '../data/gallery'
import { defaultSchoolSettings, usePublicData } from '../lib/api'
import { Eyebrow, PageHero, SectionTitle } from '../components/Shared'
import { handleImageError } from '../lib/image'

const localPhoto = (id: string) => galleryPreviewPhotos.find((photo) => photo.id === id) ?? galleryPreviewPhotos[0]

type Teacher = { _id: string; name: string; role: string; qualification?: string; experienceYears?: number; bio?: string; photoUrl?: string; isDemo?: boolean }
type SchoolImage = { _id: string; url: string; altText: string; title: string; category?: string }
type FacilityItem = { _id?: string; title: string; description: string; icon?: (typeof facilities)[number]['icon'] }

function inferGalleryCategory(photo: SchoolImage): Exclude<GalleryCategory, 'All'> {
  if (photo.category && galleryCategories.includes(photo.category as GalleryCategory) && photo.category !== 'All') {
    return photo.category as Exclude<GalleryCategory, 'All'>
  }
  const details = `${photo.title} ${photo.altText}`.toLowerCase()
  if (/campus|building|garden|grounds|pathway/.test(details)) return 'Campus'
  if (/class|lesson|science|laboratory|library|read|study|learn/.test(details)) return 'Academics'
  if (/sport|basketball|football|soccer|game|athlet/.test(details)) return 'Sports'
  if (/event|celebrat|festival|dance|performance|concert|stage|ceremony/.test(details)) return 'Events'
  return 'Activities'
}

export function AboutPage() {
  const { data: settings } = usePublicData('/public/settings', defaultSchoolSettings)
  return <><PageHero eyebrow="A little about us" title="A school shaped around childhood." copy="We believe growing up should be full of wonder, good questions, kind people and the confidence to try." image={localPhoto('campus-garden').src} /><section className="about-story section-wrap"><div className="about-story-image"><img src={localPhoto('playground-activities').src} alt={localPhoto('playground-activities').alt} loading="lazy" decoding="async" onError={handleImageError} /></div><div className="about-story-copy"><SectionTitle eyebrow="Our point of view" title={<>Childhood isn't a<br /><em>race to the finish.</em></>} copy="It's a time to feel safe, find your voice and discover how wonderfully capable you are." /><p>{settings.introduction || 'We’re building a school community that values the whole child. Our approach brings caring relationships, purposeful teaching, joyful exploration and a strong sense of belonging together — so each learner has room to grow in their own way.'}</p><p>Every child arrives with their own strengths, interests and hopes. We make space for those differences and help each learner take their next confident step.</p><div className="values-row"><span><HeartHandshake />Care</span><span><Lightbulb />Curiosity</span><span><ShieldCheck />Belonging</span></div></div></section><section className="vision-section"><div className="section-wrap vision-grid"><div><span className="vision-icon">✳</span><Eyebrow light>Our vision</Eyebrow><h2>{settings.vision || 'A world where every child knows they can.'}</h2><p>{settings.vision ? '' : 'Vision statement to be confirmed and updated by the school.'}</p></div><div><span className="vision-icon">↗</span><Eyebrow light>Our mission</Eyebrow><h2>{settings.mission || 'Make every school day a chance to grow.'}</h2><p>{settings.mission ? '' : 'Mission statement to be confirmed and updated by the school.'}</p></div></div></section><section className="simple-cta"><h2>Curious about our school?</h2><Link to="/principal" className="text-link">Read the Principal’s message <ArrowUpRight size={16} /></Link></section></>
}

export function PrincipalMessagePage() {
  const { data: settings } = usePublicData('/public/settings', defaultSchoolSettings)
  return <><PageHero eyebrow="A welcome from our Principal" title="Every child deserves a bright beginning." copy="A message from the person who helps guide our school community." image={localPhoto('classroom-learning').src} /><section className="principal-note section-wrap"><div className="principal-mark" aria-hidden="true">“</div><div><Eyebrow>A note from the Principal</Eyebrow><blockquote>{settings.principalWelcome || 'The Principal’s welcome message will appear here once provided by the school.'}</blockquote><span className="principal-label">{settings.schoolName}</span></div></section><section className="simple-cta"><h2>Get to know our school</h2><Link to="/about" className="text-link">About the school <ArrowUpRight size={16} /></Link></section></>
}

export function AcademicsPage() {
  const { data: classes } = usePublicData<SchoolClass[]>('/public/classes', initialClasses)
  const classOptions = classes.length > 0 ? classes : initialClasses
  return <><PageHero eyebrow="Learning at every age" title="Curiosity is a wonderful curriculum." copy="A welcoming learning journey gives children the confidence to explore, the skills to grow and the joy of discovering what they can do." image={localPhoto('classroom-learning').src} /><section className="academics-intro section-wrap"><SectionTitle eyebrow="A journey of discovery" title={<>Every age. Every stage.<br /><em>Every possibility.</em></>} copy="A caring learning journey gives each child space to build strong foundations and discover new interests." /><div className="academic-cards">{classOptions.map((item, index) => <article className={`academic-card academic-${index % 6 + 1}`} key={item._id ?? item.name}><span className="program-number">{String(index + 1).padStart(2, '0')}</span><span className="program-age">{item.ageRange}</span><h3>{item.name}</h3><p>{item.description}</p><span className="academic-icon"><BookOpen size={21} /></span></article>)}</div>{classes.length === 0 && <p className="config-note">These are example programmes. Confirm the school’s actual classes and age ranges before publishing.</p>}</section><section className="learning-promise"><div className="section-wrap learning-grid"><div><Eyebrow light>How we learn</Eyebrow><h2>For the joy of knowing.<br /><em>For the courage to try.</em></h2></div><p>Children make sense of the world in many ways. Our learning experiences connect ideas with action, build confidence alongside knowledge and make room for every learner’s voice.</p></div></section></>
}

export function FacilitiesPage() {
  const { data: images } = usePublicData<SchoolImage[]>('/public/media/facility', [])
  const { data: managedFacilities } = usePublicData<{ _id?: string; title: string; description: string }[]>('/public/facilities', [])
  const facilityItems: FacilityItem[] = managedFacilities.length ? managedFacilities : facilities
  return <><PageHero eyebrow="Room to be you" title="A campus made for discovery." copy="A good school day has room for concentration, creativity, movement and the small conversations that help children feel at home." image={localPhoto('campus-walkway').src} /><section className="facilities-body section-wrap"><SectionTitle eyebrow="Spaces with possibility" title={<>A little room for<br /><em>a lot of growing.</em></>} copy="Thoughtful spaces support focused learning, hands-on discovery and active play throughout the day." /><div className="facility-cards">{facilityItems.map((item, index) => { const Icon = item.icon ?? facilities.find((facility) => facility.title === item.title)?.icon ?? facilities[index % facilities.length].icon; return <article className={`facility-card facility-card-${index % facilities.length + 1}`} key={item._id ?? item.title}><span className="facility-card-icon"><Icon size={25} /></span><h3>{item.title}</h3><p>{item.description}</p><span className="facility-card-number">{String(index + 1).padStart(2, '0')}</span></article> })}</div>{managedFacilities.length === 0 && <p className="config-note">These are editable preview examples. Confirm actual facilities with the school before publishing.</p>}{images.length > 0 && <div className="facility-image-grid">{images.map((image) => <figure key={image._id}><img src={image.url} alt={image.altText} loading="lazy" onError={handleImageError} />{image.title && <figcaption>{image.title}</figcaption>}</figure>)}</div>}</section><section className="facility-photo-strip"><img src={images[0]?.url ?? localPhoto('campus-walkway').src} alt={images[0]?.altText || localPhoto('campus-walkway').alt} loading="lazy" decoding="async" onError={handleImageError} /><span>Every corner has a story waiting to happen.</span></section></>
}

export function StaffPage() {
  const { data: teachers } = usePublicData<Teacher[]>('/public/teachers', [])
  const demoProfiles = teachers.some((teacher) => teacher.isDemo)
  return <><PageHero eyebrow="The people who make it" title="Kind people. Curious minds." copy="Children thrive when they’re known, listened to and encouraged. Meet the caring team behind your child’s school day." image={localPhoto('library-reading').src} /><section className="staff-body section-wrap"><SectionTitle eyebrow="Our people" title={<>A team that makes<br /><em>room to shine.</em></>} copy="Meet the educators who bring care, curiosity and encouragement to each school day." />{demoProfiles && <p className="staff-demo-notice" role="note">Demonstration profiles: sample content only; these are not verified school staff.</p>}{teachers.length ? <div className="staff-grid">{teachers.map((teacher) => <article className="teacher-card" key={teacher._id}>{teacher.photoUrl ? <img src={teacher.photoUrl} alt={`${teacher.name} profile`} onError={handleImageError} /> : <div className="teacher-initials" aria-hidden="true">{teacher.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>}<div className="teacher-card-content"><span className="teacher-role">{teacher.role}</span><h3>{teacher.name}</h3>{teacher.qualification && <p className="teacher-qualification">{teacher.qualification}</p>}{typeof teacher.experienceYears === 'number' && <span className="teacher-experience">{teacher.experienceYears} years experience</span>}{teacher.bio && <p className="teacher-bio">{teacher.bio}</p>}</div></article>)}</div> : <div className="staff-placeholder"><div className="staff-placeholder-icon"><HeartHandshake size={30} /></div><h3>Meet your school’s team</h3><p>Our teachers’ profiles will be shared here as the school adds them. Please contact us if you’d like to know more about the team.</p><Link to="/contact" className="text-link">Ask us about our team <ArrowUpRight size={16} /></Link></div>}</section><section className="staff-values"><div className="section-wrap staff-values-inner"><Eyebrow light>What matters to us</Eyebrow><h2>Kindness is something<br /><em>we learn by living it.</em></h2><p>Our educators create a place where children feel seen, supported and ready to be themselves.</p></div></section></>
}

export function GalleryPage() {
  const fallbackImages: SchoolImage[] = galleryPreviewPhotos.map((photo) => ({ _id: photo.id, url: photo.src, altText: photo.alt, title: photo.title, category: photo.category }))
  const { data: galleryImages, error } = usePublicData<SchoolImage[]>('/public/media/gallery', fallbackImages)
  const [category, setCategory] = useState<GalleryCategory>('All')
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const [isClosing, setIsClosing] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const isPreview = galleryImages.length === 0 || galleryImages.every((photo) => fallbackImages.some((preview) => preview._id === photo._id))
  const photosToDisplay = (isPreview ? fallbackImages : galleryImages).map((photo) => ({ ...photo, category: inferGalleryCategory(photo) }))
  const visiblePhotos = category === 'All' ? photosToDisplay : photosToDisplay.filter((photo) => photo.category === category)
  const activePhoto = activeIndex === null ? null : visiblePhotos[activeIndex]
  const lightboxOpen = activeIndex !== null
  const closeLightbox = useCallback(() => {
    setIsClosing(true)
    window.setTimeout(() => {
      setActiveIndex(null)
      setIsClosing(false)
      triggerRef.current?.focus()
    }, 220)
  }, [])

  useEffect(() => {
    if (!lightboxOpen) return
    const originalOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        closeLightbox()
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setActiveIndex((current) => current === null ? null : (current - 1 + visiblePhotos.length) % visiblePhotos.length)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        setActiveIndex((current) => current === null ? null : (current + 1) % visiblePhotos.length)
      } else if (event.key === 'Tab' && dialogRef.current) {
        const controls = dialogRef.current.querySelectorAll<HTMLButtonElement>('button:not([disabled])')
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = originalOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [lightboxOpen, visiblePhotos.length, closeLightbox])

  return <>
    <PageHero eyebrow="A peek into our days" title="Little moments, lasting memories." copy="A little window into the learning, laughter and lovely everyday moments that make school feel like school." image={galleryPreviewPhotos[0].src} />
    <section className="full-gallery section-wrap">
      <SectionTitle eyebrow="Life at school" title={<>A little joy in<br /><em>every frame.</em></>} copy="Browse photographs from our school community." />
      {isPreview && <p className="gallery-preview-note" role={error ? 'status' : 'note'}>Illustrative royalty-free photographs are shown until school-approved gallery images are added in the admin media manager.</p>}
      <div className="gallery-filters" role="group" aria-label="Filter gallery by category">
        {galleryCategories.map((item) => <button className={category === item ? 'is-active' : ''} type="button" key={item} aria-pressed={category === item} onClick={() => { setCategory(item); setActiveIndex(null) }}>{item}<span aria-hidden="true">{item === 'All' ? photosToDisplay.length : photosToDisplay.filter((photo) => photo.category === item).length}</span></button>)}
      </div>
      {visiblePhotos.length > 0 ? <div className="full-gallery-grid">
        {visiblePhotos.map((photo, index) => <figure className={`full-gallery-item full-gallery-${index % 6 + 1}`} key={photo._id || photo.url}>
          <button className="gallery-image-button" type="button" aria-label={`Open ${photo.title || 'school life'} image`} onClick={(event) => { triggerRef.current = event.currentTarget; setIsClosing(false); setActiveIndex(index) }}>
            <img src={photo.url} alt={photo.altText || photo.title || 'A moment from school'} loading="lazy" decoding="async" onError={handleImageError} />
            <span className="gallery-image-caption"><small>{photo.category}</small>{photo.title || 'School life'}<ArrowUpRight size={18} aria-hidden="true" /></span>
          </button>
        </figure>)}
      </div> : <p className="empty-gallery">There are no photographs in this category yet.</p>}
    </section>
    {activePhoto && activeIndex !== null && <div className={`gallery-lightbox${isClosing ? ' is-closing' : ''}`} role="dialog" aria-modal="true" aria-label="School gallery photograph" ref={dialogRef} onClick={(event) => { if (event.target === event.currentTarget) closeLightbox() }}>
      <button className="gallery-lightbox-close" type="button" aria-label="Close gallery" ref={closeButtonRef} onClick={closeLightbox}><X size={22} /></button>
      <button className="gallery-lightbox-nav gallery-lightbox-prev" type="button" aria-label="Previous photograph" disabled={visiblePhotos.length < 2} onClick={() => setActiveIndex((activeIndex - 1 + visiblePhotos.length) % visiblePhotos.length)}><ArrowLeft size={22} /></button>
      <figure className="gallery-lightbox-figure">
        <img src={activePhoto.url} alt={activePhoto.altText || activePhoto.title || 'A moment from school'} onError={handleImageError} />
        <figcaption><span>{activePhoto.category} · {String(activeIndex + 1).padStart(2, '0')} / {String(visiblePhotos.length).padStart(2, '0')}</span><strong>{activePhoto.title || 'School life'}</strong></figcaption>
      </figure>
      <button className="gallery-lightbox-nav gallery-lightbox-next" type="button" aria-label="Next photograph" disabled={visiblePhotos.length < 2} onClick={() => setActiveIndex((activeIndex + 1) % visiblePhotos.length)}><ArrowRight size={22} /></button>
    </div>}
  </>
}
