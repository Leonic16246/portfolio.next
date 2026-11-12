import { describe, it, expect } from 'vitest'
import { ensureSyntaxTree } from '@codemirror/language'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { EditorState } from '@codemirror/state'
import { buildLivePreview } from './markdown-live-preview'

/**
 * The text left on show once everything hidden is taken out, with an image as `<img src>`.
 * `caret` is where the selection is in a focused editor; leave it out for an unfocused one.
 */
function shown(doc: string, caret: number | null = null) {
  const state = EditorState.create({
    doc,
    selection: { anchor: caret ?? 0 },
    extensions: [markdown({ base: markdownLanguage })],
  })
  ensureSyntaxTree(state, doc.length, 5000)
  const decorations = buildLivePreview(state, caret !== null, [{ from: 0, to: doc.length }])

  let text = ''
  let pos = 0
  decorations.between(0, doc.length, (from, to, decoration) => {
    // Line and mark decorations style the text without hiding any of it
    if (from === to || decoration.spec.class) return
    text += doc.slice(pos, from) + (decoration.spec.widget ? `<img ${decoration.spec.widget.src}>` : '')
    pos = to
  })
  return text + doc.slice(pos)
}

describe('buildLivePreview', () => {
  it('hides the marks of a heading along with the space after them', () => {
    expect(shown('## Title')).toBe('Title')
  })

  it('hides inline marks', () => {
    expect(shown('Some **bold**, *emphasis*, ~~struck~~ and `code`')).toBe('Some bold, emphasis, struck and code')
  })

  it('shows a link as its text', () => {
    expect(shown('A [link](https://example.com "title") here')).toBe('A link here')
  })

  it('leaves a link whose URL part runs onto another line fully as source', () => {
    const doc = 'A [link](https://example.com\n"title") here'
    expect(shown(doc)).toBe(doc)
  })

  it('hides the mark of a quote', () => {
    expect(shown('> quoted')).toBe('quoted')
  })

  it('shows an image in place of its source', () => {
    expect(shown('![alt text](/images/a.png)')).toBe('<img /images/a.png>')
  })

  it('leaves the fences of a code block and its content alone', () => {
    const fence = '```js\nconst a = **1**\n```'
    expect(shown(fence)).toBe(fence)
  })

  it('leaves the line the caret is on as source', () => {
    //            0         1         2
    //            0123456789012345678901234
    const doc = '## Title\n\nSome **bold**'
    expect(shown(doc, 3)).toBe('## Title\n\nSome bold')
    expect(shown(doc, 12)).toBe('Title\n\nSome **bold**')
  })

  it('leaves the line with the caret as source for a link and an image too', () => {
    expect(shown('[link](https://example.com)', 2)).toBe('[link](https://example.com)')
    expect(shown('![alt](/a.png)', 2)).toBe('![alt](/a.png)')
  })

  it('renders every line when the editor is not focused', () => {
    expect(shown('## Title\n\nSome **bold**')).toBe('Title\n\nSome bold')
  })

  it('only decorates the ranges it is asked for', () => {
    const doc = '## One\n\n## Two'
    const state = EditorState.create({ doc, extensions: [markdown({ base: markdownLanguage })] })
    ensureSyntaxTree(state, doc.length, 5000)
    const hidden: number[] = []
    buildLivePreview(state, false, [{ from: 8, to: doc.length }]).between(0, doc.length, (from) => void hidden.push(from))
    expect(hidden).toEqual([8])
  })
})
