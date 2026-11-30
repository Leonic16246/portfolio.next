import type { ReactNode } from 'react'

/** A small bordered label, such as a skill or a project's tech. */
export default function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={['px-4 py-2 rounded-lg border border-white/10 font-geist-mono text-sm text-white/80 transition hover:border-white/20 hover:text-white/90', className].filter(Boolean).join(' ')}>{children}</span>
}
