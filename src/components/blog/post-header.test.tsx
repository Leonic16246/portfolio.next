import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostHeader from './post-header'

const props = {
  title: 'A new post',
  excerpt: 'What it is about',
  date: '2026-01-19T08:19:00.000000+00:00',
  thumbnailUrl: null,
}

describe('PostHeader', () => {
  it('shows the title, standfirst and a link back to the blog', () => {
    render(<PostHeader {...props} />)
    expect(screen.getByRole('heading', { level: 1, name: 'A new post' })).toBeInTheDocument()
    expect(screen.getByText('What it is about')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Blog/ })).toHaveAttribute('href', '/blog')
  })

  it('renders without an excerpt', () => {
    render(<PostHeader {...props} excerpt={null} />)
    expect(screen.queryByText('What it is about')).not.toBeInTheDocument()
  })

  it('shows the thumbnail of a post that has one, and nothing for one that does not', () => {
    const { container, rerender } = render(<PostHeader {...props} />)
    expect(container.querySelector('img')).not.toBeInTheDocument()

    rerender(<PostHeader {...props} thumbnailUrl="/images/thumbnail.png" />)
    const image = container.querySelector('img')
    expect(image?.getAttribute('src')).toContain(encodeURIComponent('/images/thumbnail.png'))
    // Decorative: the title beside it already names the post
    expect(image).toHaveAttribute('alt', '')
  })
})
