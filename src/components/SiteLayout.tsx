
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from './icons'
import { navItems } from '../data'
import { defaultSchoolSettings, usePublicData } from '../lib/api'

const currentYear = new Date().getFullYear()

export function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const footerClickCount = useRef(0)
  const footerClickTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const { data: settings, error: settingsError } = usePublicData('/public/settings', defaultSchoolSettings)

  useEffect(() => {
    document.title = `${settings.schoolName} | ${settings.tagline}`
  }, [settings.schoolName, settings.tagline])

  useEffect(() => {
    return () => {
      if (footerClickTimer.current) {
        clearTimeout(footerClickTimer.current)
      }
    }
  }, [])

  function handleFooterBrandClick(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()

    footerClickCount.current += 1

    if (footerClickCount.current === 5) {
      if (footerClickTimer.current) {
        clearTimeout(footerClickTimer.current)
      }

      footerClickCount.current = 0
      footerClickTimer.current = null
      navigate('/admin')
      return
    }

    if (footerClickCount.current === 1) {
      footerClickTimer.current = setTimeout(() => {
        footerClickCount.current = 0
        footerClickTimer.current = null
      }, 3000)
    }

    navigate('/')
  }

  return (
    <>
      <div className="topline"><span>{settings.tagline}</span><span className="topline-right">A bright beginning starts here <span aria-hidden="true">✳</span></span></div>
      <header className="site-header">
        <Link to="/" className="brand" aria-label="English Medium School home" onClick={() => setMenuOpen(false)}>
          <span className="brand-mark">✳</span>
          <span className="brand-name"><strong>{settings.schoolName}</strong><small>ENGLISH MEDIUM SCHOOL</small></span>
        </Link>
        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? <X /> : <Menu />}</button>
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => <NavLink key={item.to} to={item.to} onClick={() => setMenuOpen(false)}>{item.label}</NavLink>)}
          <Link className="button button-small button-dark nav-cta" to="/admissions" onClick={() => setMenuOpen(false)}>Enquire now <ArrowUpRight size={15} /></Link>
        </nav>
      </header>
      {settingsError && <p className="live-data-note" role="status">School information is temporarily unavailable; preview content is shown where available.</p>}
      <main><Outlet /></main>
      <footer className="site-footer">
        <div className="footer-main">
          <div className="footer-brand">
            <Link to="/" className="brand brand-light" onClick={handleFooterBrandClick}>
              <span className="brand-mark">✳</span>
              <span className="brand-name"><strong>{settings.schoolName}</strong><small>ENGLISH MEDIUM SCHOOL</small></span>
            </Link>
            <p>A warm, welcoming place where every child can discover their own bright beginning.</p>
            {settings.email && <a className="footer-mail" href={`mailto:${settings.email}`}>{settings.email} <ArrowUpRight size={15} /></a>}
            {(settings.facebookUrl || settings.instagramUrl) && <div className="footer-socials">{settings.facebookUrl && <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook <ArrowUpRight size={13} /></a>}{settings.instagramUrl && <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram <ArrowUpRight size={13} /></a>}</div>}
          </div>
          <div className="footer-links"><h3>Explore</h3><Link to="/about">Our school</Link><Link to="/academics">Learning</Link><Link to="/facilities">Campus life</Link><Link to="/staff">Our people</Link></div>
          <div className="footer-links"><h3>For families</h3><Link to="/admissions">Admissions</Link><Link to="/gallery">Photo stories</Link><Link to="/contact">Get in touch</Link><Link to="/admin">Administrator sign in</Link></div>
          <div className="footer-contact"><h3>Come say hello</h3><p>{settings.address || 'School address to be added'}</p>{settings.phone && <p><a href={`tel:${settings.phone}`}>{settings.phone}</a></p>}<Link className="footer-map" to="/contact">Plan your visit <ArrowUpRight size={15} /></Link></div>
        </div>
        <div className="footer-bottom"><span>© {currentYear} {settings.schoolName}. All rights reserved.</span><span>Made for little big possibilities <span aria-hidden="true">✳</span></span></div>
      </footer>
    </>
  )
}

