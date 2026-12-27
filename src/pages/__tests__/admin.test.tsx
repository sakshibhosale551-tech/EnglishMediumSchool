import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { AdminPage } from '../AdminPage'
import { SettingsManager, TeacherManager } from '../SchoolContentManager'
import { StaffPage } from '../InformationPages'
import { defaultSchoolSettings } from '../../lib/api'

function response(body: unknown, status = 200) {
  return { ok: status < 400, status, json: async () => body } as Response
}

afterEach(() => {
  cleanup()
  sessionStorage.clear()
  vi.unstubAllGlobals()
})

describe('admin workflows', () => {
  it('loads each dashboard resource once when React StrictMode replays effects', async () => {
    sessionStorage.setItem('school_admin_token', 'strict-mode-test-token')
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const path = new URL(String(input)).pathname
      if (path.endsWith('/public/settings')) return response({ settings: defaultSchoolSettings })
      if (path.endsWith('/enquiries')) return response({ enquiries: [] })
      if (path.endsWith('/teachers')) return response({ teachers: [] })
      if (path.endsWith('/classes')) return response({ classes: [] })
      if (path.endsWith('/media')) return response({ images: [] })
      if (path.endsWith('/announcements')) return response({ announcements: [] })
      if (path.endsWith('/testimonials')) return response({ testimonials: [] })
      if (path.endsWith('/facilities')) return response({ facilities: [] })
      return response({ message: 'Unexpected request.' }, 404)
    })
    vi.stubGlobal('fetch', fetchMock)

    render(<StrictMode><MemoryRouter><AdminPage /></MemoryRouter></StrictMode>)
    expect(await screen.findByRole('heading', { name: 'School dashboard' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(8)
  })

  it('shows a clear retry-later message when a dashboard request is rate limited', async () => {
    sessionStorage.setItem('school_admin_token', 'rate-limit-test-token')
    vi.stubGlobal('fetch', vi.fn(async () => response({ message: 'Too many dashboard requests. Please wait a moment before retrying.' }, 429)))
    render(<MemoryRouter><AdminPage /></MemoryRouter>)
    expect((await screen.findByRole('alert')).textContent).toMatch(/Request to \/teachers was rate limited\. Too many dashboard requests.*retrying/)
  })

  it('logs in and logs out without retaining the session token', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      const path = new URL(String(input)).pathname
      if (path.endsWith('/auth/login')) return response({ token: 'temporary-test-token' })
      if (path.endsWith('/public/settings')) return response({ settings: defaultSchoolSettings })
      if (path.endsWith('/enquiries')) return response({ enquiries: [] })
      if (path.endsWith('/teachers')) return response({ teachers: [] })
      if (path.endsWith('/classes')) return response({ classes: [] })
      if (path.endsWith('/media')) return response({ images: [] })
      if (path.endsWith('/announcements')) return response({ announcements: [] })
      if (path.endsWith('/testimonials')) return response({ testimonials: [] })
      if (path.endsWith('/facilities')) return response({ facilities: [] })
      return response({ message: 'Unexpected request.' }, 404)
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<MemoryRouter><AdminPage /></MemoryRouter>)

    await user.type(screen.getByLabelText('Email'), 'admin@example.test')
    await user.type(screen.getByLabelText('Password'), 'not-a-real-password')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByRole('heading', { name: 'School dashboard' })).toBeTruthy()
    expect(sessionStorage.getItem('school_admin_token')).toBe('temporary-test-token')

    await user.click(screen.getByRole('button', { name: /sign out/i }))
    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeTruthy()
    expect(sessionStorage.getItem('school_admin_token')).toBeNull()
  })

  it('saves editable homepage heading and introduction through the settings API', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({
      settings: { ...defaultSchoolSettings, heroHeading: 'A new school welcome', heroSubheading: 'A message supplied by the school.' },
    }))
    vi.stubGlobal('fetch', fetchMock)
    const onSaved = vi.fn()
    const user = userEvent.setup()
    render(<SettingsManager settings={defaultSchoolSettings} token="temporary-token" onSaved={onSaved} onError={vi.fn()} />)

    await user.type(screen.getByLabelText('Homepage heading'), 'A new school welcome')
    await user.type(screen.getByLabelText('Homepage introduction'), 'A message supplied by the school.')
    await user.click(screen.getByRole('button', { name: /save school information/i }))

    expect(await screen.findByLabelText('Homepage heading')).toBeTruthy()
    expect(onSaved).toHaveBeenCalledWith(expect.objectContaining({
      heroHeading: 'A new school welcome',
      heroSubheading: 'A message supplied by the school.',
    }))
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(String(fetchMock.mock.calls[0]?.[0])).toContain('/settings')
    expect(request.method).toBe('PUT')
    expect(new Headers(request.headers).get('Authorization')).toBe('Bearer temporary-token')
  })

  it('creates a teacher profile with qualifications and experience and reports success', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) => response({ teacher: { _id: 'teacher-1' } }, 201))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<TeacherManager teachers={[]} token="temporary-token" onReload={vi.fn(async () => {})} onError={vi.fn()} />)

    await user.type(screen.getByLabelText('Full name'), 'Mrs. Priya Sharma')
    await user.type(screen.getByLabelText('Professional designation'), 'Pre-Primary Teacher')
    await user.type(screen.getByLabelText('Educational qualification'), 'B.Ed.')
    await user.clear(screen.getByLabelText('Years of experience'))
    await user.type(screen.getByLabelText('Years of experience'), '5')
    await user.type(screen.getByLabelText('Professional description'), 'A sample description.')
    await user.click(screen.getByRole('button', { name: 'Add teacher' }))

    expect((await screen.findByRole('status')).textContent).toContain('Teacher profile added.')
    const request = fetchMock.mock.calls[0]?.[1] as RequestInit
    expect(JSON.parse(String(request.body))).toEqual(expect.objectContaining({
      name: 'Mrs. Priya Sharma',
      role: 'Pre-Primary Teacher',
      qualification: 'B.Ed.',
      experienceYears: 5,
    }))
  })

  it('shows teacher qualifications, experience and the demonstration disclaimer publicly', async () => {
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      if (new URL(String(input)).pathname.endsWith('/public/teachers')) {
        return response({ teachers: [{
          _id: 'demo-1',
          name: 'Mrs. Priya Sharma',
          role: 'Pre-Primary Teacher',
          qualification: 'B.Ed.',
          experienceYears: 5,
          bio: 'A sample description.',
          isDemo: true,
        }] })
      }
      return response({ teachers: [] })
    }))
    render(<MemoryRouter><StaffPage /></MemoryRouter>)

    expect(await screen.findByText('B.Ed.')).toBeTruthy()
    expect(screen.getByText('5 years experience')).toBeTruthy()
    expect(screen.getByRole('note').textContent).toContain('not verified school staff')
  })
})
