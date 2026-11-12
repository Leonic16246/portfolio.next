import { describe, it, expect, vi, afterEach } from 'vitest'
import { groupPostsByMonth, toPostSummary, type PostSummary } from './blog'

function post(id: string, created_at: string): PostSummary {
  return { id, title: `Post ${id}`, slug: `post-${id}`, excerpt: null, created_at, thumbnailUrl: null }
}

describe('groupPostsByMonth', () => {
  it('groups consecutive posts under their month, keeping their order', () => {
    const months = groupPostsByMonth([
      post('a', '2026-11-09T01:00:00Z'),
      post('b', '2026-11-02T01:00:00Z'),
      post('c', '2026-10-20T01:00:00Z'),
    ])
    expect(months.map((month) => month.label)).toEqual(['Nov 2026', 'Oct 2026'])
    expect(months[0].posts.map(({ post, day }) => [post.id, day])).toEqual([['a', '09'], ['b', '02']])
    expect(months[1].posts.map(({ post }) => post.id)).toEqual(['c'])
  })

  it('uses New Zealand time, so a late-UTC post falls on the next day and month', () => {
    // 31 Oct 12:30 UTC is 1 Nov 01:30 NZDT
    const [month] = groupPostsByMonth([post('a', '2026-10-31T12:30:00Z')])
    expect(month.label).toBe('Nov 2026')
    expect(month.posts[0].day).toBe('01')
  })

  it('leaves out posts with a malformed date', () => {
    expect(groupPostsByMonth([post('a', 'not a date')])).toEqual([])
  })

  it('returns nothing for no posts', () => {
    expect(groupPostsByMonth([])).toEqual([])
  })
})

describe('toPostSummary', () => {
  const row = { id: 'a', title: 'Post a', slug: 'post-a', excerpt: null, created_at: '2026-11-09T01:00:00Z' }

  afterEach(() => vi.unstubAllEnvs())

  it('turns the stored thumbnail path into its public address', () => {
    vi.stubEnv('NEXT_PUBLIC_SUPABASE_URL', 'https://project.supabase.co')
    expect(toPostSummary({ ...row, thumbnail_path: 'abc.png' })).toEqual({
      ...row,
      thumbnailUrl: 'https://project.supabase.co/storage/v1/object/public/post-images/abc.png',
    })
  })

  it('leaves a post without a thumbnail without one', () => {
    expect(toPostSummary({ ...row, thumbnail_path: null })).toEqual({ ...row, thumbnailUrl: null })
  })
})
