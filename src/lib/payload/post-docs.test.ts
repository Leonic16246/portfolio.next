import { describe, expect, it } from 'vitest'
import { toPostSummary, toPublishedPost, type PostDoc } from './post-docs'

const doc: PostDoc = {
  id: 7,
  title: 'Hello',
  slug: 'hello',
  content: '# Hi',
  excerpt: 'A post',
  createdAt: '2026-11-01T00:00:00.000Z',
  thumbnail: { url: '/payload-api/media/file/abc.jpg' },
}

describe('toPostSummary', () => {
  it('maps a post to what the blog index shows', () => {
    expect(toPostSummary(doc)).toEqual({
      id: '7',
      title: 'Hello',
      slug: 'hello',
      excerpt: 'A post',
      created_at: '2026-11-01T00:00:00.000Z',
      thumbnailUrl: '/payload-api/media/file/abc.jpg',
    })
  })

  it('has no thumbnail when the post has none', () => {
    expect(toPostSummary({ ...doc, thumbnail: null }).thumbnailUrl).toBeNull()
    expect(toPostSummary({ ...doc, thumbnail: undefined }).thumbnailUrl).toBeNull()
  })

  it('has no thumbnail when its media doc was not populated', () => {
    expect(toPostSummary({ ...doc, thumbnail: 3 }).thumbnailUrl).toBeNull()
  })

  it('has no thumbnail when its media doc has no address', () => {
    expect(toPostSummary({ ...doc, thumbnail: {} }).thumbnailUrl).toBeNull()
  })

  it('turns a missing excerpt into null', () => {
    expect(toPostSummary({ ...doc, excerpt: undefined }).excerpt).toBeNull()
  })
})

describe('toPublishedPost', () => {
  it('adds the content to the summary', () => {
    expect(toPublishedPost(doc)).toEqual({ ...toPostSummary(doc), content: '# Hi' })
  })
})
