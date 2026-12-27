import { ArrowRight } from './icons'
import { Link } from 'react-router-dom'
import { handleImageError } from '../lib/image'

export function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <div className={`eyebrow ${light ? 'eyebrow-light' : ''}`}><span className="eyebrow-dot" />{children}</div>
}

export function SectionTitle({ eyebrow, title, copy, light = false }: { eyebrow: string; title: React.ReactNode; copy?: string; light?: boolean }) {
  return <div className={`section-title ${light ? 'section-title-light' : ''}`} data-reveal><Eyebrow light={light}>{eyebrow}</Eyebrow><h2>{title}</h2>{copy && <p>{copy}</p>}</div>
}

export function Reveal({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`reveal ${className}`} data-reveal>{children}</div>
}

export function TextLink({ to, children }: { to: string; children: React.ReactNode }) {
  return <Link className="text-link" to={to}>{children}<ArrowRight size={17} /></Link>
}

export function PageHero({ eyebrow, title, copy, image }: { eyebrow: string; title: React.ReactNode; copy: string; image: string }) {
  return <section className="page-hero"><div className="page-hero-copy" data-reveal><Eyebrow>{eyebrow}</Eyebrow><h1>{title}</h1><p>{copy}</p></div><div className="page-hero-image" data-reveal-image><img src={image} alt="" decoding="async" onError={handleImageError} /></div></section>
}
