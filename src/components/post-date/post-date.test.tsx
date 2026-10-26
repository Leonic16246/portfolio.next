import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostDate from './post-date'

// 08:19 UTC on 19 Jan is 21:19 the same day in New Zealand (NZDT, UTC+13).
const summer = '2026-01-19T08:19:27Z'
// 20:00 UTC on 19 Jul is already 20 Jul in New Zealand (NZST, UTC+12).
const winter = '2026-07-19T20:00:00Z'

describe('PostDate', () => {
  it.each([
    ['short', summer, '19 Jan 2026, 21:19 NZDT'],
    ['numeric', summer, '19/01/2026, 21:19 NZDT'],
    ['numeric', winter, '20/07/2026, 08:00 NZST'],
  ] as const)('formats %s dates in New Zealand time (%s)', (format, date, expected) => {
    render(<PostDate date={date} format={format} />)

    const time = screen.getByText(expected)
    expect(time.tagName).toBe('TIME')
    expect(time.getAttribute('datetime')).toBe(new Date(date).toISOString())
  })

  it('gives a valid datetime attribute for Supabase timestamps with microseconds', () => {
    render(<PostDate date="2026-01-19T08:19:27.173273+00:00" />)

    expect(screen.getByText('19/01/2026, 21:19 NZDT').getAttribute('datetime')).toBe('2026-01-19T08:19:27.173Z')
  })

  it('renders nothing for a malformed date instead of throwing', () => {
    const { container } = render(<PostDate date="not a date" />)

    expect(container).toBeEmptyDOMElement()
  })
})
