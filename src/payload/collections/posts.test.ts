// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { validateSlug } from './posts'

const validate = (value: string | null | undefined) => validateSlug(value, {} as Parameters<typeof validateSlug>[1])

describe('validateSlug', () => {
  it('accepts lowercase words joined by single dashes', () => {
    for (const slug of ['iphone-models', 'slug-test', '2', 'rtx-3080-review']) expect(validate(slug)).toBe(true)
  })

  it('needs a slug', () => {
    expect(validate('')).toBe('Every post needs a slug.')
    expect(validate(null)).toBe('Every post needs a slug.')
  })

  it('turns away anything that would change where the link points', () => {
    for (const slug of ['c#-tips', 'a/b', 'what?', '100%', 'Upper-Case', 'two  spaces', '-leading', 'trailing-', 'double--dash']) {
      expect(validate(slug)).toMatch(/lowercase letters, numbers and single dashes/)
    }
  })
})
