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

  it('falls back to home for a path that only leaves the site once its dot segments are resolved', () => {
    for (const value of ['/.//evil.example', '/%2e//evil.example', '/a/..//evil.example', '/./\\evil.example', '/..//evil.example/x?y#z']) {
      expect(safeReturnTo(value)).toBe('/')
    }
  })

  it('still resolves dot segments that stay on the site', () => {
    expect(safeReturnTo('/a/../account')).toBe('/account')
    expect(safeReturnTo('/./account?tab=1')).toBe('/account?tab=1')
  })
})
