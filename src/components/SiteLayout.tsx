import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from './icons'
import { navItems } from '../data'
import { defaultSchoolSettings, usePublicData } from '../lib/api'
import { useScrollReveals } from '../hooks/useScrollReveals'

const currentYear = new Date().getFullYear()

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const reduceMotion = useReducedMotion()
  const isHomePage = location.pathname === '/'
  const footerNameClicks = useRef({ count: 0, startedAt: 0 })
  const { data: settings, error: settingsError } = usePublicData('/public/settings', defaultSchoolSettings)

  useEffect(() => {
    document.title = `${settings.schoolName} | ${settings.tagline}`
  }, [settings.schoolName, settings.tagline])

  useEffect(() => {
    const updateHeader = () => setIsScrolled(window.scrollY > 24)
    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [])

  useScrollReveals(location.pathname)

  function handleFooterBrandClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!(event.target instanceof Element) || !event.target.closest('.footer-brand-name')) return
    const now = Date.now()
    if (!footerNameClicks.current.count || now - footerNameClicks.current.startedAt > 3000) {
      footerNameClicks.current = { count: 1, startedAt: now }
      return
    }
    footerNameClicks.current.count += 1
    if (footerNameClicks.current.count === 5) {
      event.preventDefault()
      footerNameClicks.current = { count: 0, startedAt: 0 }
      navigate('/admin')
    }
  }

  return (
    <>
      <div className="topline"><span>{settings.tagline}</span><span className="topline-right">Independent thinking. Shared purpose.</span></div>
      <header className={`site-header ${isHomePage ? 'is-home' : ''} ${isScrolled ? 'is-scrolled' : ''} ${menuOpen ? 'menu-open' : ''}`}>
        <Link to="/" className="brand" aria-label={`${settings.schoolName} home`} onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">✳</span>
          <span className="brand-name"><strong>{settings.schoolName}</strong><small>INTERNATIONAL SCHOOL</small></span>
        </Link>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item, index) => <NavLink key={item.to} to={item.to} style={{ '--nav-index': index } as CSSProperties} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
          <Link className="button button-small button-dark nav-cta" to="/admissions" onClick={() => setMenuOpen(false)}>Enquire now <ArrowUpRight size={15} /></Link>
        </nav>
      </header>
      {settingsError && <p className="live-data-note" role="status">School information is temporarily unavailable; preview content is shown where available.</p>}
      <motion.main
        key={location.pathname}
        className="page-transition"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduceMotion ? 0 : 0.36, ease: [0.22, 0.61, 0.36, 1] }}
      >
        <Outlet />
      </motion.main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand brand-light" onClick={handleFooterBrandClick}><span className="brand-mark">✳</span><span className="brand-name"><strong className="footer-brand-name">{settings.schoolName}</strong><small>INTERNATIONAL SCHOOL</small></span></Link>
            <p>{settings.tagline}</p>
            {settings.email && <a className="footer-mail" href={`mailto:${settings.email}`}>{settings.email} <ArrowUpRight size={15} /></a>}
            {(settings.facebookUrl || settings.instagramUrl) && <div className="footer-socials">{settings.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook <ArrowUpRight size={13} /></a>}{settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={13} /></a>}</div>}
          </div>
          <div className="footer-links"><h3>Discover</h3><Link to="/about">Our school</Link><Link to="/academics">Learning</Link><Link to="/facilities">Campus life</Link><Link to="/staff">Our people</Link></div>
          <div className="footer-links"><h3>For families</h3><Link to="/admissions">Admissions</Link><Link to="/gallery">Photo journal</Link><Link to="/contact">Get in touch</Link><Link to="/admin">Administrator sign in</Link></div>
          <div className="footer-contact"><h3>Visit our school</h3><p>{settings.address || 'We look forward to welcoming your family.'}</p>{settings.phone && <p><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}<Link className="footer-map" to="/contact">Plan a visit <ArrowUpRight size={15} /></Link></div>
        </div>
        <div className="footer-bottom"><span>© {currentYear} {settings.schoolName}. All rights reserved.</span><span>Learning today, leading tomorrow.</span></div>
      </footer>
    </>
  )
}
