import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Button from './button'

describe('Button', () => {
  it('renders a link when given an href', () => {
    render(<Button href="/contact">Contact Me</Button>)
    expect(screen.getByRole('link', { name: 'Contact Me' })).toHaveAttribute('href', '/contact')
  })

  it('opens external links in a new tab', () => {
    render(<Button href="https://example.com" external>Source</Button>)
    const link = screen.getByRole('link', { name: 'Source' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    expect(link).toHaveAttribute('href', 'https://example.com')
  })

  it('renders a non-submitting button without an href', () => {
    render(<Button>Try again</Button>)
    expect(screen.getByRole('button', { name: 'Try again' })).toHaveAttribute('type', 'button')
  })

  it('keeps an explicit submit type', () => {
    render(<Button type="submit">Login</Button>)
    expect(screen.getByRole('button', { name: 'Login' })).toHaveAttribute('type', 'submit')
  })
})
