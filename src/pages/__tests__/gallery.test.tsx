import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { GalleryPage } from '../InformationPages'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ gallery: [] }),
  }) as Response))
})

describe('school gallery', () => {
  it('shows local preview photos and filters them by category', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><GalleryPage /></MemoryRouter>)

    const gallery = await screen.findByRole('group', { name: 'Filter gallery by category' })
    expect(screen.getByRole('note').textContent).toMatch(/illustrative royalty-free photographs/i)
    expect(screen.getAllByRole('button', { name: /^Open .* image$/ })).toHaveLength(13)

    await user.click(within(gallery).getByRole('button', { name: /^Sports/ }))
    expect(screen.getAllByRole('button', { name: /^Open .* image$/ })).toHaveLength(2)
    expect(within(gallery).getByRole('button', { name: /^Sports/ }).getAttribute('aria-pressed')).toBe('true')
  })

  it('opens the lightbox and supports previous, next and Escape controls', async () => {
    const user = userEvent.setup()
    render(<MemoryRouter><GalleryPage /></MemoryRouter>)
    await screen.findByRole('group', { name: 'Filter gallery by category' })
    await user.click(screen.getByRole('button', { name: 'Open Paths across campus image' }))

    const lightbox = screen.getByRole('dialog', { name: 'School gallery photograph' })
    expect(within(lightbox).getByRole('img', { name: /tree-lined walkway/i })).toBeTruthy()
    await user.click(within(lightbox).getByRole('button', { name: 'Next photograph' }))
    expect(within(lightbox).getByRole('img', { name: /red-brick academic building/i })).toBeTruthy()
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    await waitFor(() => expect(within(lightbox).getByRole('img', { name: /tree-lined walkway/i })).toBeTruthy())
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'School gallery photograph' })).toBeNull())
  })
})
