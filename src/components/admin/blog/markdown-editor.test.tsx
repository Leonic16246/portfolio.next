import { useState } from 'react'
import { describe, it, expect, vi } from 'vitest'
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { EditorView } from '@codemirror/view'
import MarkdownEditor from './markdown-editor'

function Editor({ initial = '', onChange }: { initial?: string; onChange?: (value: string) => void }) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <span id="label">Content</span>
      <MarkdownEditor
        value={value}
        onChange={(next) => {
          setValue(next)
          onChange?.(next)
        }}
        labelledBy="label"
        placeholder="Write here"
      />
      <button onClick={() => setValue('Set from outside')}>Replace</button>
    </>
  )
}

const editorView = () => {
  const view = EditorView.findFromDOM(screen.getByRole('textbox'))
  if (!view) throw new Error('No editor was mounted')
  return view
}

describe('MarkdownEditor', () => {
  it('mounts a labelled editor holding the value', () => {
    render(<Editor initial={'## Title\n\nSome text'} />)
    expect(screen.getByRole('textbox', { name: 'Content' })).toBeInTheDocument()
    expect(editorView().state.doc.toString()).toBe('## Title\n\nSome text')
  })

  it('shows the placeholder while empty', () => {
    render(<Editor />)
    expect(screen.getByText('Write here')).toBeInTheDocument()
  })

  it('reports edits made in the editor', () => {
    const onChange = vi.fn()
    render(<Editor initial="Hello" onChange={onChange} />)

    act(() => editorView().dispatch({ changes: { from: 5, insert: ' world' } }))

    expect(onChange).toHaveBeenCalledExactlyOnceWith('Hello world')
  })

  it('takes on a value set from outside without reporting it back', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<Editor initial="Hello" onChange={onChange} />)

    await user.click(screen.getByRole('button', { name: 'Replace' }))

    expect(editorView().state.doc.toString()).toBe('Set from outside')
    expect(onChange).not.toHaveBeenCalled()
  })

  it('removes the editor when it unmounts', () => {
    const { container, unmount } = render(<Editor initial="Hello" />)
    expect(container.querySelector('.cm-editor')).toBeInTheDocument()
    unmount()
    expect(document.querySelector('.cm-editor')).not.toBeInTheDocument()
  })
})
