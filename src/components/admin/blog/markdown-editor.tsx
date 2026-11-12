'use client'

import { useEffect, useRef } from 'react'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { markdown, markdownLanguage } from '@codemirror/lang-markdown'
import { EditorState } from '@codemirror/state'
import { EditorView, keymap, placeholder as placeholderText } from '@codemirror/view'
import { markdownLivePreview } from '@/lib/markdown-live-preview'

interface MarkdownEditorProps {
  value: string
  onChange: (value: string) => void
  /** The id of the element that labels the editor. */
  labelledBy: string
  placeholder?: string
}

/**
 * A markdown field that shows its content rendered as it is written. The line
 * being edited turns back into its source, and renders again once the caret leaves it.
 */
export default function MarkdownEditor({ value, onChange, labelledBy, placeholder = '' }: MarkdownEditorProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  // The document as the editor last had it, to tell its own edits from a value set from outside.
  const documentRef = useRef(value)
  const onChangeRef = useRef(onChange)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    if (!parentRef.current) return

    const view = new EditorView({
      parent: parentRef.current,
      state: EditorState.create({
        doc: documentRef.current,
        extensions: [
          history(),
          keymap.of([...defaultKeymap, ...historyKeymap]),
          markdown({ base: markdownLanguage, completeHTMLTags: false }),
          EditorView.lineWrapping,
          markdownLivePreview,
          placeholderText(placeholder),
          EditorView.contentAttributes.of({ 'aria-labelledby': labelledBy, spellcheck: 'true' }),
          EditorView.updateListener.of((update) => {
            if (!update.docChanged) return
            const next = update.state.doc.toString()
            if (next === documentRef.current) return
            documentRef.current = next
            onChangeRef.current(next)
          }),
        ],
      }),
    })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
  }, [labelledBy, placeholder])

  // Follow a value that was set from outside the editor.
  useEffect(() => {
    const view = viewRef.current
    if (!view || value === documentRef.current) return
    documentRef.current = value
    view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: value } })
  }, [value])

  return (
    <div
      ref={parentRef}
      className="rounded-lg border border-white/10 bg-black/40 px-4 py-3 text-base text-white/80 transition focus-within:border-white/25 md:text-lg"
    />
  )
}
