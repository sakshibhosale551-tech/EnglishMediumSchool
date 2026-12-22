import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdmissionForm } from '../FormsPages'

function jsonResponse(body: unknown, status = 200) {
  return { ok: status < 400, status, json: async () => body } as Response
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('admission enquiry form', () => {
  it('submits the required details and reports the API response', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input).endsWith('/public/classes')) return jsonResponse({ classes: [{ name: 'Nursery' }] })
      return jsonResponse({ message: 'Thanks for getting in touch.' }, 201)
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<AdmissionForm />)

    await user.type(await screen.findByLabelText('Student’s name'), 'Test Student')
    await user.type(screen.getByLabelText('Parent / guardian name'), 'Test Guardian')
    await user.type(screen.getByLabelText('Contact number'), '9876543210')
    await user.type(screen.getByLabelText('Email address'), 'guardian@example.test')
    await user.selectOptions(screen.getByLabelText('Class applying for'), 'Nursery')
    await user.click(screen.getByRole('button', { name: /send admission enquiry/i }))

    expect((await screen.findByRole('status')).textContent).toContain('Thanks for getting in touch.')
    expect(fetchMock).toHaveBeenCalledTimes(2)
    const request = fetchMock.mock.calls[1]?.[1] as RequestInit
    expect(JSON.parse(String(request.body))).toMatchObject({
      studentName: 'Test Student',
      parentName: 'Test Guardian',
      classApplyingFor: 'Nursery',
    })
  })

  it('shows a useful error when the API rejects an enquiry', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      if (String(input).endsWith('/public/classes')) return jsonResponse({ classes: [{ name: 'Nursery' }] })
      return jsonResponse({ message: 'Please check the submitted information.' }, 400)
    })
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    render(<AdmissionForm />)

    await user.type(await screen.findByLabelText('Student’s name'), 'Test Student')
    await user.type(screen.getByLabelText('Parent / guardian name'), 'Test Guardian')
    await user.type(screen.getByLabelText('Contact number'), '9876543210')
    await user.type(screen.getByLabelText('Email address'), 'guardian@example.test')
    await user.selectOptions(screen.getByLabelText('Class applying for'), 'Nursery')
    await user.click(screen.getByRole('button', { name: /send admission enquiry/i }))

    await waitFor(() => expect(screen.getByRole('status').textContent).toContain('Please check the submitted information.'))
  })
})
