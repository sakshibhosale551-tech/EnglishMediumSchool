import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { SiteLayout } from '../SiteLayout'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  sessionStorage.clear()
})

function renderSite() {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ settings: { schoolName: 'EnglishMediumSchool' } }),
  }) as Response))
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route element={<SiteLayout />}>
          <Route index element={<h1>Home page</h1>} />
        </Route>
        <Route path="/admin" element={<><h1>Welcome back.</h1><label>Email<input /></label><label>Password<input /></label></>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('footer admin shortcut', () => {
  it('opens the normal admin login after five name clicks within three seconds', async () => {
    vi.spyOn(Date, 'now').mockReturnValue(1000)
    const user = userEvent.setup()
    renderSite()
    const footer = within(screen.getByRole('contentinfo'))
    const schoolName = await footer.findByText('EnglishMediumSchool')

    for (let click = 0; click < 5; click += 1) await user.click(schoolName)

    expect(await screen.findByRole('heading', { name: 'Welcome back.' })).toBeTruthy()
    expect(screen.getByLabelText('Email')).toBeTruthy()
    expect(screen.getByLabelText('Password')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('starts a new sequence after three seconds and keeps normal brand navigation', async () => {
    let now = 1000
    vi.spyOn(Date, 'now').mockImplementation(() => now)
    const user = userEvent.setup()
    renderSite()
    const footer = within(screen.getByRole('contentinfo'))
    const schoolName = await footer.findByText('EnglishMediumSchool')

    for (let click = 0; click < 4; click += 1) await user.click(schoolName)
    now += 3001
    await user.click(schoolName)

    expect(screen.getByRole('heading', { name: 'Home page' })).toBeTruthy()
    expect(screen.queryByRole('heading', { name: 'Welcome back.' })).toBeNull()
  })
})
