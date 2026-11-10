import { describe, it, expect } from 'vitest'
import { toSessionCookie } from './session-cookie'

describe('toSessionCookie', () => {
  it('removes the lifetime so the cookie ends with the browser session', () => {
    const options = { path: '/', sameSite: 'lax' as const, maxAge: 400 * 24 * 60 * 60, expires: new Date() }
    expect(toSessionCookie(options)).toEqual({ path: '/', sameSite: 'lax' })
  })

  it('does not change the options it was given', () => {
    const options = { path: '/', maxAge: 60 }
    toSessionCookie(options)
    expect(options).toEqual({ path: '/', maxAge: 60 })
  })

  it('keeps a deletion intact, so logging out still clears the cookie', () => {
    const options = { path: '/', maxAge: 0 }
    expect(toSessionCookie(options)).toEqual({ path: '/', maxAge: 0 })
  })
})
