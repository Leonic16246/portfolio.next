// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { validatePcId } from './pc'

type Options = Parameters<typeof validatePcId>[1]
const validate = (value: number | null | undefined, operation: 'create' | 'update') => validatePcId(value, { operation } as Options)

describe('validatePcId', () => {
  it('accepts whole numbers from 0 up', () => {
    expect(validate(0, 'update')).toBe(true)
    expect(validate(52, 'create')).toBe(true)
  })

  it('lets a new build leave it empty, for the next free number to fill in', () => {
    expect(validate(null, 'create')).toBe(true)
    expect(validate(undefined, 'create')).toBe(true)
  })

  it('does not let a saved build lose its number', () => {
    expect(validate(null, 'update')).toBe('Every build needs a number.')
  })

  it('turns away numbers its address could not hold', () => {
    expect(validate(2.5, 'update')).toBe('Use a whole number, 0 or more.')
    expect(validate(-1, 'create')).toBe('Use a whole number, 0 or more.')
  })
})
