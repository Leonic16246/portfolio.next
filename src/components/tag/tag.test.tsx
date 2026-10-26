import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import Tag from './tag'

describe('Tag', () => {
  it('renders its label', () => {
    render(<Tag>TypeScript</Tag>)
    expect(screen.getByText('TypeScript')).toBeInTheDocument()
  })

  it('adds extra classes after its own', () => {
    render(<Tag className="mt-2">React</Tag>)
    const classes = screen.getByText('React').className.split(' ')
    expect(classes.at(-1)).toBe('mt-2')
    expect(classes).toContain('rounded-lg')
  })
})
