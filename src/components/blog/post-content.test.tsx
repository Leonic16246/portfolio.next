import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import PostContent from './post-content'

describe('PostContent', () => {
  it('renders an empty fenced block without the text "undefined"', () => {
    const { container } = render(<PostContent content={'```\n```'} />)
    expect(container).not.toHaveTextContent('undefined')
  })

  it('highlights a fenced block', () => {
    const { container } = render(<PostContent content={'```js\nconst x = 1\n```'} />)
    expect(container).toHaveTextContent('const x = 1')
    expect(container.querySelector('code.language-js')).toBeInTheDocument()
  })
})
