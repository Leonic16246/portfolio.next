// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { updateSession } from './proxy'

const mocks = vi.hoisted(() => ({ claims: null as { sub: string } | null }))

vi.mock('@supabase/ssr', () => ({
  createServerClient: () => ({
    auth: { getClaims: async () => ({ data: mocks.claims ? { claims: mocks.claims } : null }) },
  }),
}))

const visit = (path: string, method = 'GET') => updateSession(new NextRequest(`https://site.example${path}`, { method }))

beforeEach(() => {
  mocks.claims = { sub: 'user-1' }
})

describe('updateSession on the auth pages', () => {
  it('lets a logged-out visitor through', async () => {
    mocks.claims = null
    const response = await visit('/login?next=/account')
    expect(response.headers.get('location')).toBeNull()
  })

  it('sends a logged-in visitor home when no page was asked for', async () => {
    const response = await visit('/login')
    expect(response.headers.get('location')).toBe('https://site.example/')
  })

  it('sends a logged-in visitor on to the page they were after, without leaving the parameter behind', async () => {
    const response = await visit('/login?next=%2Faccount%3Ftab%3Dsecurity')
    expect(response.headers.get('location')).toBe('https://site.example/account?tab=security')
  })

  it('does the same from the signup page', async () => {
    const response = await visit('/signup?next=/account')
    expect(response.headers.get('location')).toBe('https://site.example/account')
  })

  it('goes home rather than to another site', async () => {
    for (const next of ['//evil.example/steal', '/.//evil.example', '/%2e//evil.example', '/a/..//evil.example']) {
      const response = await visit(`/login?next=${encodeURIComponent(next)}`)
      expect(response.headers.get('location')).toBe('https://site.example/')
    }
  })

  it('goes home rather than back to an auth page, which would loop', async () => {
    for (const next of ['/login', '/signup', '/login/x', '/login?next=/login', '/%6Cogin', '/%73ignup/x', '/%zz']) {
      const response = await visit(`/login?next=${encodeURIComponent(next)}`)
      expect(response.headers.get('location')).toBe('https://site.example/')
    }
  })
})

describe('updateSession on a form post from a stale auth page', () => {
  it('goes home as a plain page load, rather than replaying the post anywhere', async () => {
    const response = await visit('/login?next=/account', 'POST')
    expect(response.headers.get('location')).toBe('https://site.example/')
    expect(response.status).toBe(303)
  })
})

describe('updateSession on pages that need a login', () => {
  it('sends a logged-out visitor to login, remembering the page', async () => {
    mocks.claims = null
    const response = await visit('/account?tab=security')
    expect(response.headers.get('location')).toBe('https://site.example/login?next=%2Faccount%3Ftab%3Dsecurity')
  })
})
