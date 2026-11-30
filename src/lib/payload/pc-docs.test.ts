import { describe, expect, it } from 'vitest'
import { parsePCId, toContainsTerm, toPCItem } from './pc-docs'

describe('toPCItem', () => {
  it('maps a build to what the site shows', () => {
    expect(toPCItem({ pcId: 22, name: 'Sean', cpu: 'Ryzen 7 1700', gpu: 'Radeon RX 460', note: 'PC' })).toEqual({
      pcId: 22,
      name: 'Sean',
      cpu: 'Ryzen 7 1700',
      gpu: 'Radeon RX 460',
      note: 'PC',
    })
  })

  it('keeps build number 0, which is a real build', () => {
    expect(toPCItem({ pcId: 0, name: 'Leonic' })?.pcId).toBe(0)
  })

  it('turns missing fields into empty text', () => {
    expect(toPCItem({ pcId: 1, name: 'A', cpu: null, gpu: undefined })).toEqual({ pcId: 1, name: 'A', cpu: '', gpu: '', note: '' })
  })

  it('has no item for a build without a number', () => {
    expect(toPCItem({ name: 'A' })).toBeNull()
    expect(toPCItem({ pcId: null, name: 'A' })).toBeNull()
  })
})

describe('parsePCId', () => {
  it('reads a whole number, including 0', () => {
    expect(parsePCId('22')).toBe(22)
    expect(parsePCId('0')).toBe(0)
  })

  it.each(['', 'abc', '1.5', '-1', '1e3', ' 2', '2 '])('rejects %j', (id) => {
    expect(parsePCId(id)).toBeNull()
  })
})

describe('toContainsTerm', () => {
  it('leaves ordinary search text as it is', () => {
    expect(toContainsTerm('RTX 3080')).toBe('RTX 3080')
  })

  it('makes the pattern characters % and _ literal', () => {
    expect(toContainsTerm('100%')).toBe('100\\%')
    expect(toContainsTerm('rtx_3080')).toBe('rtx\\_3080')
  })

  it('escapes a backslash first, so it cannot cancel an escape', () => {
    expect(toContainsTerm('a\\%')).toBe('a\\\\\\%')
  })
})
