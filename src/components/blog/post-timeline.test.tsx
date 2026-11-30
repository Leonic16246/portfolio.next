import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostTimeline from './post-timeline'

const months = [
  {
    label: 'Nov 2026',
    posts: [
      { day: '09', post: { id: '1', title: 'Newest', slug: 'newest', excerpt: null, created_at: '2026-11-09T01:00:00Z', thumbnailUrl: null as string | null } },
    ],
  },
  {
    label: 'Oct 2026',
    posts: [
      { day: '20', post: { id: '2', title: 'Older', slug: 'older', excerpt: null, created_at: '2026-10-20T01:00:00Z', thumbnailUrl: null } },
    ],
  },
]

describe('PostTimeline', () => {
  it('lists each post under its month, linked to the post', () => {
    render(<PostTimeline title="All posts" months={months} />)
    expect(screen.getByRole('navigation', { name: 'All posts' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Nov 2026' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Oct 2026' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Newest/ })).toHaveAttribute('href', '/blog/newest')
    expect(screen.getByRole('link', { name: /Older/ })).toHaveAttribute('href', '/blog/older')
  })

  it('shows the thumbnail of a post that has one', () => {
    const withThumbnail = structuredClone(months)
    withThumbnail[0].posts[0].post.thumbnailUrl = '/images/thumbnail.png'
    const { container } = render(<PostTimeline title="All posts" months={withThumbnail} />)

    const images = container.querySelectorAll('img')
    expect(images).toHaveLength(1)
    expect(images[0].getAttribute('src')).toContain(encodeURIComponent('/images/thumbnail.png'))
    expect(screen.getByRole('link', { name: /Newest/ })).toContainElement(images[0])
  })
})
