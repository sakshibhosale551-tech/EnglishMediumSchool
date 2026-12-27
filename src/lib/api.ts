import { useEffect, useState } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5001/api'

export class ApiError extends Error {
  readonly status: number
  readonly path: string

  constructor(message: string, status: number, path = '') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.path = path
  }
}

export type Enquiry = {
  studentName: string
  parentName: string
  phone: string
  email: string
  classApplyingFor: string
  message: string
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers)
  if (!(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)
  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  let data: unknown
  if (response.status === 204) data = {}
  else {
    try {
      data = await response.json()
    } catch {
      if (response.ok) throw new Error('The server returned an invalid response.')
      data = {}
    }
  }
  if (!response.ok) {
    const serverMessage = typeof data === 'object' && data !== null && 'message' in data && typeof data.message === 'string'
      ? data.message
      : ''
    const message = response.status === 429
      ? `Request to ${path} was rate limited. ${serverMessage || 'Please wait before trying again.'}`
      : serverMessage || `Request failed (${response.status})`
    throw new ApiError(message, response.status, path)
  }
  return data as T
}

export function submitEnquiry(enquiry: Enquiry) {
  return apiRequest<{ message: string }>('/enquiries', { method: 'POST', body: JSON.stringify(enquiry) })
}

export type SchoolSettings = {
  schoolName: string
  tagline: string
  heroHeading: string
  heroSubheading: string
  introduction: string
  vision: string
  mission: string
  principalWelcome: string
  address: string
  phone: string
  email: string
  officeHours: string
  facebookUrl: string
  instagramUrl: string
}

export const defaultSchoolSettings: SchoolSettings = {
  schoolName: 'Your School Name',
  tagline: 'A happy place to learn, grow & belong',
  heroHeading: '',
  heroSubheading: '',
  introduction: '',
  vision: '',
  mission: '',
  principalWelcome: '',
  address: '',
  phone: '',
  email: '',
  officeHours: '',
  facebookUrl: '',
  instagramUrl: '',
}

export function usePublicData<T>(path: string, fallback: T) {
  const [data, setData] = useState(fallback)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest<{ [key: string]: T }>(path)
      .then((response) => {
        const key = path.endsWith('/settings') ? 'settings' : Object.keys(response)[0]
        if (active && key && response[key] !== undefined) setData(response[key])
        if (active) setError('')
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(cause instanceof Error ? cause.message : 'School information is temporarily unavailable.')
      })
    return () => { active = false }
  }, [path])

  return { data, error }
}
