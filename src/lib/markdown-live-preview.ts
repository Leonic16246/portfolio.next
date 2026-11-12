import { HighlightStyle, syntaxHighlighting, syntaxTree } from '@codemirror/language'
import type { EditorState, Extension, Range } from '@codemirror/state'
import { Decoration, type DecorationSet, EditorView, ViewPlugin, type ViewUpdate, WidgetType } from '@codemirror/view'
import { tags } from '@lezer/highlight'

/** An image shown in place of its `![alt](url)` source. */
class ImageWidget extends WidgetType {
  constructor(readonly src: string, readonly alt: string) {
    super()
  }

  eq(other: ImageWidget) {
    return other.src === this.src && other.alt === this.alt
  }

  toDOM(view: EditorView) {
    const image = document.createElement('img')
    image.src = this.src
    image.alt = this.alt
    image.className = 'inline-block max-h-96 max-w-full rounded border border-white/10'
    // The image only takes up its height once it has loaded, so the editor has to measure again then.
    image.addEventListener('load', () => view.requestMeasure())
    return image
  }
}

const hidden = Decoration.replace({})
const inlineCode = Decoration.mark({ class: 'rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-[0.875em]' })
const codeLine = Decoration.line({ class: 'bg-white/5 font-geist-mono text-sm' })
const tableLine = Decoration.line({ class: 'font-geist-mono text-sm' })
// Important, because the editor's own theme sets the padding of a line.
const quoteLine = Decoration.line({ class: 'border-l-4 border-white/20 pl-4!' })

/**
 * Decorates markdown so it reads as rendered text: the syntax marks (`##`, `**`, the
 * URL of a link...) are hidden and images are shown in place of their source. The lines
 * the selection touches are left as plain source while the editor has focus, so moving
 * onto a line turns it back into what was typed.
 */
export function buildLivePreview(
  state: EditorState,
  focused: boolean,
  visibleRanges: readonly { from: number; to: number }[],
): DecorationSet {
  const { doc } = state
  const revealed = focused
    ? state.selection.ranges.map((range) => ({ from: doc.lineAt(range.from).from, to: doc.lineAt(range.to).to }))
    : []
  const isRevealed = (from: number, to: number) => revealed.some((range) => from <= range.to && to >= range.from)

  const decorations: Range<Decoration>[] = []

  // A plugin may not replace a line break, so anything spanning lines is left as source.
  const fitsOnLine = (from: number, to: number) => doc.lineAt(from).to >= to
  const replace = (from: number, to: number, decoration: Decoration) => {
    if (from < to && fitsOnLine(from, to)) decorations.push(decoration.range(from, to))
  }
  // Hides a mark along with the space that separates it from the text it applies to.
  const hideWithSpace = (from: number, to: number) => {
    replace(from, doc.sliceString(to, to + 1) === ' ' ? to + 1 : to, hidden)
  }

  for (const visible of visibleRanges) {
    const decorateLines = (from: number, to: number, decoration: Decoration) => {
      const end = Math.min(to, visible.to)
      for (let pos = Math.max(from, visible.from); pos <= end; ) {
        const line = doc.lineAt(pos)
        decorations.push(decoration.range(line.from))
        pos = line.to + 1
      }
    }

    syntaxTree(state).iterate({
      from: visible.from,
      to: visible.to,
      enter(node) {
        const parent = node.node.parent

        switch (node.name) {
          case 'FencedCode':
          case 'CodeBlock':
            decorateLines(node.from, node.to, codeLine)
            break

          case 'Table':
            decorateLines(node.from, node.to, tableLine)
            break

          case 'Blockquote':
            decorateLines(node.from, node.to, quoteLine)
            break

          case 'QuoteMark':
            if (!isRevealed(node.from, node.to)) hideWithSpace(node.from, node.to)
            break

          case 'HeaderMark':
            // Only the `#` marks: the underline of a setext heading is a line of its own.
            if (parent?.name.startsWith('ATXHeading') && !isRevealed(node.from, node.to)) {
              hideWithSpace(node.from, node.to)
            }
            break

          case 'EmphasisMark':
          case 'StrikethroughMark':
            if (parent && !isRevealed(parent.from, parent.to)) replace(node.from, node.to, hidden)
            break

          case 'InlineCode':
            decorations.push(inlineCode.range(node.from, node.to))
            break

          case 'CodeMark':
            // The fences of a code block stay, as hiding them would hide where the block ends.
            if (parent?.name === 'InlineCode' && !isRevealed(parent.from, parent.to)) replace(node.from, node.to, hidden)
            break

          case 'Link': {
            // [text](url): hide the opening bracket, and everything from the closing one on.
            const marks = node.node.getChildren('LinkMark')
            if (marks.length < 2 || isRevealed(node.from, node.to)) break
            // Both or neither: a tail that runs over a line break cannot be hidden, and a link
            // with only its opening bracket gone reads as broken markdown.
            if (!fitsOnLine(marks[1].from, node.to)) break
            replace(marks[0].from, marks[0].to, hidden)
            replace(marks[1].from, node.to, hidden)
            break
          }

          case 'Image': {
            const url = node.node.getChild('URL')
            if (!url || isRevealed(node.from, node.to)) break
            const marks = node.node.getChildren('LinkMark')
            const alt = marks.length >= 2 ? doc.sliceString(marks[0].to, marks[1].from) : ''
            const widget = new ImageWidget(doc.sliceString(url.from, url.to), alt)
            replace(node.from, node.to, Decoration.replace({ widget }))
            return false
          }
        }
      },
    })
  }

  return Decoration.set(decorations, true)
}

const livePreview = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet

    constructor(view: EditorView) {
      this.decorations = buildLivePreview(view.state, view.hasFocus, view.visibleRanges)
    }

    update(update: ViewUpdate) {
      const parsedFurther = syntaxTree(update.startState) !== syntaxTree(update.state)
      if (update.docChanged || update.selectionSet || update.viewportChanged || update.focusChanged || parsedFurther) {
        this.decorations = buildLivePreview(update.state, update.view.hasFocus, update.view.visibleRanges)
      }
    }
  },
  { decorations: (plugin) => plugin.decorations },
)

// Mirrors the look of a published post (see PostContent) closely enough to write against.
const highlightStyle = HighlightStyle.define([
  { tag: tags.heading1, class: 'text-4xl font-semibold text-white/90' },
  { tag: tags.heading2, class: 'text-2xl font-semibold text-white/90' },
  { tag: tags.heading3, class: 'text-xl font-semibold text-white/90' },
  { tag: [tags.heading4, tags.heading5, tags.heading6], class: 'font-semibold text-white/90' },
  { tag: tags.strong, class: 'font-semibold text-white/90' },
  { tag: tags.emphasis, class: 'italic' },
  { tag: tags.strikethrough, class: 'line-through' },
  { tag: tags.link, class: 'text-white/90 underline decoration-white/30 underline-offset-4' },
  { tag: tags.monospace, class: 'font-geist-mono' },
  { tag: tags.quote, class: 'text-white/70' },
  // Syntax that is only on show while its line is being edited. Dimmed with opacity,
  // as a mark also carries the colour of the heading or link it belongs to.
  { tag: [tags.processingInstruction, tags.url, tags.labelName, tags.contentSeparator], class: 'opacity-50' },
])

// Only what the utility classes cannot reach: the editor scopes its own base styles more tightly than they are.
const theme = EditorView.theme(
  {
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': { fontFamily: 'inherit', lineHeight: 'inherit' },
    '.cm-content': { minHeight: '24rem', padding: '0' },
    '.cm-line': { padding: '0' },
    '.cm-placeholder': { color: 'rgb(255 255 255 / 0.4)' },
  },
  { dark: true },
)

/** Makes a CodeMirror markdown editor show its content rendered, revealing the source of the line being edited. */
export const markdownLivePreview: Extension = [livePreview, syntaxHighlighting(highlightStyle), theme]
