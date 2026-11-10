import { describe, it, expect } from 'vitest'
import { safeReturnTo } from './return-to'

describe('safeReturnTo', () => {
  it('keeps a same-site path with its query and hash', () => {
    expect(safeReturnTo('/account')).toBe('/account')
    expect(safeReturnTo('/pc?search=amd&sort=new#top')).toBe('/pc?search=amd&sort=new#top')
  })

  it('falls back to home for a missing or non-string value', () => {
    expect(safeReturnTo(null)).toBe('/')
    expect(safeReturnTo(undefined)).toBe('/')
    expect(safeReturnTo(['/account'])).toBe('/')
    expect(safeReturnTo('')).toBe('/')
  })

  it('falls back to home for anything that leaves the site', () => {
    expect(safeReturnTo('https://evil.example/account')).toBe('/')
    expect(safeReturnTo('//evil.example')).toBe('/')
    expect(safeReturnTo('/\\evil.example')).toBe('/')
    expect(safeReturnTo('/\t/evil.example')).toBe('/')
    expect(safeReturnTo('account')).toBe('/')
    expect(safeReturnTo('javascript:alert(1)')).toBe('/')
  })
})
