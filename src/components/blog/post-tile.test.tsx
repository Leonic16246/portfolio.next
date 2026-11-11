import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostTile from './post-tile'

const post = {
  id: '1',
  title: 'An older post',
  slug: 'an-older-post',
  excerpt: 'What it was about',
  created_at: '2026-01-19T08:19:00.000000+00:00',
}

describe('PostTile', () => {
  it('links to the post and shows its title, excerpt and date', () => {
    const { container } = render(<PostTile post={post} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '/blog/an-older-post')
    expect(screen.getByRole('heading', { name: 'An older post' })).toBeInTheDocument()
    expect(screen.getByText('What it was about')).toBeInTheDocument()
    expect(container.querySelector('time')).toHaveAttribute('datetime', '2026-01-19T08:19:00.000Z')
  })

  it('renders without an excerpt', () => {
    render(<PostTile post={{ ...post, excerpt: null }} />)
    expect(screen.getByRole('heading', { name: 'An older post' })).toBeInTheDocument()
  })
})
