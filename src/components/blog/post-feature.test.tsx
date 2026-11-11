import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostFeature from './post-feature'

const post = {
  id: '1',
  title: 'A new post',
  slug: 'a-new-post',
  excerpt: 'What it is about',
  created_at: '2026-01-19T08:19:00.000000+00:00',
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
})
