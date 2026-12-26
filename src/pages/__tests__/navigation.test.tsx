import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('public school navigation', () => {
  it('renders every public route and navigates to admissions', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname
      const key = path.endsWith('/settings') ? 'settings' : path.endsWith('/classes') ? 'classes' : path.endsWith('/teachers') ? 'teachers' : path.endsWith('/announcements') ? 'announcements' : path.endsWith('/testimonials') ? 'testimonials' : 'images'
      const value = key === 'settings' ? { schoolName: 'Your School Name' } : []
      return { ok: true, status: 200, json: async () => ({ [key]: value }) } as Response
    }))
    const user = userEvent.setup()
    render(<App />)
    const mainNav = within(screen.getByRole('navigation', { name: 'Main navigation' }))

    const publicRoutes = [
      ['Home', '/', /building bright futures/i],
      ['About', '/about', /a school shaped around childhood/i],
      ["Principal's message", '/principal', /every child deserves a bright beginning/i],
      ['Academics', '/academics', /curiosity is a wonderful curriculum/i],
      ['Facilities', '/facilities', /a campus made for discovery/i],
      ['Our people', '/staff', /kind people\. curious minds/i],
      ['Gallery', '/gallery', /little moments, lasting memories/i],
      ['Contact', '/contact', /come say hello/i],
    ] as const
    for (const [label, href, heading] of publicRoutes) {
      const link = mainNav.getByRole('link', { name: label })
      expect(link.getAttribute('href')).toBe(href)
      await user.click(link)
      expect(await screen.findByRole('heading', { level: 1, name: heading })).toBeTruthy()
    }
    await user.click(screen.getByRole('link', { name: 'Enquire now' }))
    await waitFor(() => expect(screen.getByRole('heading', { name: /start a conversation/i })).toBeTruthy())
    expect(mainNav.getByRole('link', { name: 'Contact' }).getAttribute('href')).toBe('/contact')
  })
})
