import { ArrowDown, ArrowRight, ArrowUpRight, HeartHandshake, Sparkles } from '../components/icons'
import { Link } from 'react-router-dom'
import { activities, facilities, initialClasses, photos, reasons, type SchoolClass } from '../data'
import { defaultSchoolSettings, usePublicData } from '../lib/api'
import { Eyebrow, Reveal, SectionTitle, TextLink } from '../components/Shared'
import { handleImageError } from '../lib/image'

type SchoolImage = { _id?: string; url: string; altText?: string; title?: string }
type Teacher = { _id: string; name: string; role: string; photoUrl?: string }
type PublicTestimonial = { _id?: string; quote: string; name: string; role: string }
type Announcement = { _id: string; title: string; body: string }

const defaultHero = 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=2200&q=90'

export function HomePage() {
  const classResource = usePublicData<SchoolClass[]>('/public/classes', initialClasses)
  const teacherResource = usePublicData<Teacher[]>('/public/teachers', [])
  const heroResource = usePublicData<SchoolImage[]>('/public/media/hero', [])
  const galleryResource = usePublicData<SchoolImage[]>('/public/media/gallery', photos.map((photo) => ({ url: photo.src, altText: photo.alt, title: photo.label })))
  const testimonialResource = usePublicData<PublicTestimonial[]>('/public/testimonials', [])
  const announcementResource = usePublicData<Announcement[]>('/public/announcements', [])
  const settingsResource = usePublicData('/public/settings', defaultSchoolSettings)
  const classes = classResource.data.length > 0 ? classResource.data : initialClasses
  const teachers = teacherResource.data.slice(0, 3)
  const galleryImages = galleryResource.data.slice(0, 4)
  const visibleTestimonials = testimonialResource.data
  const heroImage = heroResource.data[0]?.url ?? defaultHero
  const previewNotice = [classResource.error, teacherResource.error, heroResource.error, galleryResource.error, testimonialResource.error, announcementResource.error, settingsResource.error].some(Boolean)

  return (
    <>
      <section className="hero">
        <img className="hero-image" src={heroImage} alt={heroResource.data[0]?.altText || 'Children sharing a joyful moment outdoors'} onError={handleImageError} />
        <div className="hero-overlay" />
        <div className="hero-content">
          <div className="hero-kicker"><span className="hero-kicker-icon"><Sparkles size={14} /></span> A little school for big possibilities</div>
          <h1>{settingsResource.data.heroHeading || <>Building bright futures,<br /><em>one child at a time.</em></>}</h1>
          <p>{settingsResource.data.heroSubheading || settingsResource.data.introduction || 'A happy, caring place to learn, make friends and find your own way to shine. Every big journey starts with a little wonder.'}</p>
          <div className="hero-actions"><Link className="button button-yellow" to="/admissions">Apply for admission <ArrowUpRight size={17} /></Link><Link className="button button-glass" to="/about">Explore our school <ArrowRight size={17} /></Link></div>
          <div className="hero-note"><span className="hero-note-star">✳</span><span>Curious minds.<br />Kind hearts. Bright starts.</span></div>
        </div>
        <a className="hero-scroll" href="#welcome"><span>Scroll to discover</span><ArrowDown size={14} /></a>
        <div className="hero-index"><span>01</span> / 04</div>
      </section>

      <section className="welcome-section section-wrap" id="welcome">
        <div className="welcome-art">
          <div className="welcome-photo photo-main"><img src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=85" alt="Students learning together with a teacher" onError={handleImageError} /></div>
          <div className="welcome-photo photo-small"><img src="https://images.unsplash.com/photo-1472162072942-cd5147eb3902?auto=format&fit=crop&w=600&q=85" alt="Children enjoying time together" onError={handleImageError} /></div>
          <div className="welcome-sticker"><span>✦</span><strong>Here, every<br />child belongs</strong></div>
          <span className="doodle doodle-welcome">✳</span>
        </div>
        <div className="welcome-copy">
          <Eyebrow>A warm welcome</Eyebrow>
          <h2>Small steps today.<br /><em>Wonderful things</em><br />tomorrow.</h2>
          <p className="lead-copy">Welcome to a school where childhood is cherished and every question is a wonderful place to begin.</p>
          <p>{settingsResource.data.introduction || 'We believe the best learning happens when children feel safe to be curious, brave enough to try and supported every step of the way. Our school brings caring people, playful discovery and purposeful learning together.'}</p>
          <div className="welcome-signoff"><span className="sign-line" /><span><strong>A note from the Principal</strong><small>{settingsResource.data.schoolName}</small></span></div>
          <TextLink to="/principal">Read the Principal’s message</TextLink>
        </div>
      </section>

      <section className="why-section">
        <div className="section-wrap">
          <SectionTitle eyebrow="The little things that matter" title={<>A brighter kind of<br /><em>school day.</em></>} copy="A thoughtful start, a kind word, a new idea. That's how extraordinary things begin." />
          <div className="reason-grid">{reasons.map((item, index) => <Reveal className={`reason-card reason-${item.color}`} key={item.title}><span className="reason-count">0{index + 1}</span><span className="reason-icon"><item.icon size={22} strokeWidth={1.7} /></span><h3>{item.title}</h3><p>{item.description}</p></Reveal>)}</div>
        </div>
      </section>

      <section className="program-section section-wrap">
        <div className="program-heading"><SectionTitle eyebrow="Room to grow" title={<>A lovely place for<br /><em>every next step.</em></>} copy="From first friendships to growing independence, discover a learning journey made for each age." /><TextLink to="/academics">Explore all academics</TextLink></div>
        <div className="program-grid">{classes.slice(0, 6).map((program, index) => <Reveal className={`program-card program-${index + 1}`} key={program._id ?? program.name}><div className="program-top"><span className="program-number">0{index + 1}</span><span className="program-arrow"><ArrowUpRight size={18} /></span></div><div><span className="program-age">{program.ageRange || 'Ages vary'}</span><h3>{program.name}</h3><p>{program.description}</p></div></Reveal>)}</div>
        <div className="config-note">Example class options—confirm the school's actual programmes and age ranges before publishing.</div>
      </section>

      <section className="campus-section">
        <div className="campus-photo"><img src="https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=1900&q=85" alt="A bright, welcoming school classroom" onError={handleImageError} /><div className="campus-photo-caption">Room to explore. Space to be you.</div></div>
        <div className="campus-content"><Eyebrow>Made for little big ideas</Eyebrow><h2>More than a place<br />to learn. <em>A place to</em><br /><em>belong.</em></h2><p>Our thoughtfully planned spaces make room for stories, experiments, movement and the everyday magic of growing up.</p>        <div className="facility-list">{facilities.slice(0, 4).map((item) => <div className="facility-row" key={item.title}><span><item.icon size={18} /></span><div><strong>{item.title}</strong><small>{item.description}</small></div><ArrowUpRight size={16} /></div>)}</div><TextLink to="/facilities">Take a look around</TextLink></div>
      </section>

      <section className="activities-section section-wrap">
        <div className="activities-intro"><Eyebrow>All the ways to shine</Eyebrow><h2>Find your thing.<br /><em>Or a new one.</em></h2><p>From the first brushstroke to the winning pass, there's always a new way to explore, create and celebrate.</p><TextLink to="/academics">Discover school life</TextLink></div>
        <div className="activities-list">{activities.map((activity, index) => <div className={`activity-row activity-${index + 1}`} key={activity.label}><span className="activity-icon"><activity.icon size={22} /></span><strong>{activity.label}</strong><span className="activity-symbol">✳</span></div>)}</div>
      </section>

      <section className="home-teachers section-wrap"><div className="home-teachers-copy"><span className="teacher-heart"><HeartHandshake size={23} /></span><Eyebrow>Here for every little step</Eyebrow><h2>Good teachers make<br /><em>room to grow.</em></h2><p>Our educators bring patience, care and a sense of possibility to every school day. They notice the small wins and encourage children to keep wondering.</p><TextLink to="/staff">Meet our teachers</TextLink></div>{teachers.length ? <div className="home-teacher-cards">{teachers.map((teacher) => <article className="home-teacher-card" key={teacher._id}>{teacher.photoUrl ? <img src={teacher.photoUrl} alt={teacher.name} loading="lazy" onError={handleImageError} /> : <div className="teacher-initials" aria-hidden="true">{teacher.name.split(' ').map((part) => part[0]).slice(0, 2).join('')}</div>}<div><small>{teacher.role}</small><strong>{teacher.name}</strong></div></article>)}</div> : <div className="teacher-values-card"><span>01</span><strong>Kindness</strong><span>02</span><strong>Curiosity</strong><span>03</span><strong>Encouragement</strong></div>}</section>

      <section className="gallery-section">
        <div className="section-wrap gallery-wrap"><div className="gallery-heading"><SectionTitle eyebrow="A peek into our days" title={<>Little moments,<br /><em>lasting memories.</em></>} copy="A few snapshots of the ideas, friendships and smiles that fill our school days." /><TextLink to="/gallery">See the gallery</TextLink></div><div className="gallery-grid">{galleryImages.map((photo, index) => <Link className={`gallery-tile gallery-tile-${index + 1}`} key={photo._id ?? photo.url} to="/gallery"><img src={photo.url} alt={photo.altText || photo.title || 'School day'} loading="lazy" onError={handleImageError} /><span>{photo.title || photo.altText || 'School life'}<ArrowUpRight size={16} /></span></Link>)}</div></div>
      </section>

      {visibleTestimonials.length > 0 && <section className="testimonial-section section-wrap"><div className="testimonial-top"><SectionTitle eyebrow="Kind words, happy hearts" title={<>Growing together,<br /><em>one kind word at a time.</em></>} copy="A school is made of the people who make it feel like home." /><span className="testimonial-flower">✳</span></div><div className="testimonial-grid">{visibleTestimonials.map((item, index) => <Reveal className={`testimonial-card testimonial-${index % 3 + 1}`} key={item._id ?? item.quote}><div className="quote-mark">“</div><p>{item.quote}</p><div className="testimonial-person"><span className="person-dot">{item.name.slice(0, 1)}</span><span><strong>{item.name}</strong><small>{item.role}</small></span></div></Reveal>)}</div></section>}

      {announcementResource.data.length > 0 && <section className="announcement-strip section-wrap"><Eyebrow>From the school</Eyebrow><div>{announcementResource.data.slice(0, 2).map((item) => <article key={item._id}><strong>{item.title}</strong><p>{item.body}</p></article>)}</div></section>}

      <section className="admission-banner"><div className="banner-doodle">✳</div><div className="banner-content"><Eyebrow light>A lovely new chapter</Eyebrow><h2>There’s a place for<br /><em>your little star here.</em></h2><p>Let’s talk about the next step. We’d love to meet your family.</p><Link className="button button-yellow" to="/admissions">Start an enquiry <ArrowUpRight size={17} /></Link></div><div className="banner-image"><img src="https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=85" alt="A student enjoying a school activity" onError={handleImageError} /><div className="banner-image-note">Big dreams<br />start little.</div></div><span className="banner-star">✦</span></section>
      {previewNotice && <p className="live-data-note" role="status">Some live school content could not be loaded. Preview content is shown where available.</p>}
    </>
  )
}
