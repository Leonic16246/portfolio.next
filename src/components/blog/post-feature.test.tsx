import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostFeature from './post-feature'

const post = {
  id: '1',
  title: 'A new post',
  slug: 'a-new-post',
  excerpt: 'What it is about',
  created_at: '2026-01-19T08:19:00.000000+00:00',
  thumbnailUrl: null,
}

describe('PostFeature', () => {
  it('links to the post and shows its title and excerpt', () => {
    render(<PostFeature post={post} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/blog/a-new-post')
    expect(screen.getByRole('heading', { name: 'A new post' })).toBeInTheDocument()
    expect(screen.getByText('What it is about')).toBeInTheDocument()
  })

  it('renders without an excerpt', () => {
    render(<PostFeature post={{ ...post, excerpt: null }} />)
    expect(screen.getByRole('heading', { name: 'A new post' })).toBeInTheDocument()
  })

  it('shows the thumbnail of a post that has one, and nothing for one that does not', () => {
    const { container, rerender } = render(<PostFeature post={post} />)
    expect(container.querySelector('img')).not.toBeInTheDocument()

    rerender(<PostFeature post={{ ...post, thumbnailUrl: '/images/thumbnail.png' }} />)
    const image = container.querySelector('img')
    expect(image?.getAttribute('src')).toContain(encodeURIComponent('/images/thumbnail.png'))
    // Decorative: the title beside it already names the post
    expect(image).toHaveAttribute('alt', '')
  })
})
