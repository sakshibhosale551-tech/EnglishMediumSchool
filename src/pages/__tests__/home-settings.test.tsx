import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from '../../App'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('homepage school settings', () => {
  it('renders saved settings from the public settings response without an unavailable warning', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname
      const response = path.endsWith('/settings')
        ? { settings: {
          schoolName: 'EnglishMediumSchool',
          tagline: 'Learning Today, Leading Tomorrow',
          heroHeading: 'Welcome to a Brighter Future',
          heroSubheading: 'Discover a place where curiosity grows...',
        } }
        : path.endsWith('/media/hero') || path.endsWith('/media/gallery')
          ? { images: [] }
          : path.endsWith('/classes')
            ? { classes: [] }
            : path.endsWith('/teachers')
              ? { teachers: [] }
              : path.endsWith('/announcements')
                ? { announcements: [] }
                : { testimonials: [] }
      return { ok: true, status: 200, json: async () => response } as Response
    }))

    render(<App />)

    expect(await screen.findByRole('heading', { name: 'Welcome to a Brighter Future' })).toBeTruthy()
    await waitFor(() => expect(screen.getAllByText('Learning Today, Leading Tomorrow').length).toBeGreaterThan(0))
    expect(screen.getByText('Discover a place where curiosity grows...')).toBeTruthy()
    expect(screen.getAllByRole('link', { name: /EnglishMediumSchool/ }).length).toBeGreaterThan(0)
    expect(screen.queryByText(/School information is temporarily unavailable/)).toBeNull()
  })
})
