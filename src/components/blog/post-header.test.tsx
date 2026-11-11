import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import PostHeader from './post-header'

const props = {
  title: 'A new post',
  excerpt: 'What it is about',
  date: '2026-01-19T08:19:00.000000+00:00',
  readingMinutes: 3,
}

describe('PostHeader', () => {
  it('shows the title, standfirst, reading time and a link back to the blog', () => {
    render(<PostHeader {...props} />)
    expect(screen.getByRole('heading', { level: 1, name: 'A new post' })).toBeInTheDocument()
    expect(screen.getByText('What it is about')).toBeInTheDocument()
    expect(screen.getByText('3 min read')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Blog/ })).toHaveAttribute('href', '/blog')
  })

  it('renders without an excerpt', () => {
    render(<PostHeader {...props} excerpt={null} />)
    expect(screen.queryByText('What it is about')).not.toBeInTheDocument()
  })
})
