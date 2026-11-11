import { isValidElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkBreaks from 'remark-breaks'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism'

interface PostContentProps {
  content: string
}

export default function PostContent({ content }: PostContentProps) {
  return (
    <div className="
      prose
      prose-invert
      prose-base md:prose-lg
      max-w-[68ch]
      break-words
      prose-p:text-white/80
      prose-li:text-white/80 prose-li:marker:text-white/40
      prose-strong:text-white/90
      prose-headings:text-white/90 prose-headings:font-semibold
      prose-h2:rounded prose-h2:border-l-4 prose-h2:border-white/25 prose-h2:bg-white/5 prose-h2:px-3 prose-h2:py-1
      prose-a:text-white/90 prose-a:underline prose-a:decoration-white/30 prose-a:underline-offset-4 prose-a:hover:decoration-white/80 prose-a:transition-colors
      prose-code:before:content-none prose-code:after:content-none
      prose-code:text-white/90 prose-code:font-normal prose-code:font-geist-mono prose-code:text-[0.875em]
      prose-code:bg-white/5 prose-code:border prose-code:border-white/10 prose-code:rounded prose-code:px-1.5 prose-code:py-0.5
      prose-blockquote:border-l-white/20 prose-blockquote:text-white/70 prose-blockquote:font-normal
      prose-hr:border-white/10
      prose-th:text-white/90 prose-thead:border-white/20 prose-tr:border-white/10 prose-td:text-white/80
      prose-img:rounded prose-img:border prose-img:border-white/10
    ">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          // Let wide tables scroll inside the card instead of overflowing it on small screens.
          table({ children }) {
            return (
              <div className="overflow-x-auto">
                <table>{children}</table>
              </div>
            )
          },
          // Fenced blocks are handled at the <pre> level so inline `code` keeps the prose styling above.
          pre({ children }) {
            // Anything other than a single <code> child (e.g. from a future plugin) renders as a plain <pre>.
            if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) return <pre className="overflow-x-auto">{children}</pre>
            const { className, children: code } = children.props
            const language = /language-(\S+)/.exec(className || '')?.[1] ?? 'text'
            return (
              <SyntaxHighlighter
                PreTag="div"
                className="not-prose"
                language={language}
                style={oneDark}
                customStyle={{
                  margin: '1.75em 0',
                  padding: '1.25em 1.5em',
                  borderRadius: '0.5rem',
                  border: '1px solid rgb(255 255 255 / 0.1)',
                  background: 'rgb(255 255 255 / 0.03)',
                  textShadow: 'none',
                  fontSize: '0.875rem',
                }}
                // Overriding codeTagProps drops the library's defaults, so restore its class and per-language style
                codeTagProps={{
                  className: `language-${language}`,
                  style: {
                    ...oneDark['code[class*="language-"]'],
                    ...oneDark[`code[class*="language-${language}"]`],
                    background: 'transparent',
                    textShadow: 'none',
                    fontFamily: 'var(--font-geist-mono)',
                  },
                }}
              >
                {String(code ?? '').replace(/\n$/, '')}
              </SyntaxHighlighter>
            )
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
