import { describe, it, expect } from 'vitest'
import { pcHref } from './pc-href'

describe('pcHref', () => {
  it.each([
    [{}, '/pc'],
    [{ search: 'rtx' }, '/pc?search=rtx'],
    [{ sort: '-name' }, '/pc?sort=-name'],
    [{ sort: '-name', search: 'rtx' }, '/pc?search=rtx&sort=-name'],
    [{ search: 'core i7' }, '/pc?search=core+i7'],
  ])('builds %o as %s', (state, expected) => {
    expect(pcHref(state)).toBe(expected)
  })
})
