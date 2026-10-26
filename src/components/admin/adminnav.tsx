import Link from 'next/link'

const adminLinks = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/blog', label: 'Posts' },
  { href: '/admin/blog/new', label: 'Create Post' },
]

export default function AdminNav({ email }: { email?: string }) {
  return (
    <nav className="border-b border-white/10">
      <div className="content-width flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
          {adminLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="font-geist-mono text-sm uppercase text-white/60 hover:text-white transition-colors"
            >
              {label}
            </Link>
          ))}
        </div>
        <div className="flex min-w-0 items-center gap-6">
          <span className="min-w-0 font-geist-mono text-sm text-white/40 truncate">
            {email}
          </span>
          <Link
            href="/blog"
            className="font-geist-mono text-sm uppercase text-white/60 hover:text-white transition-colors"
          >
            View Blog
          </Link>
        </div>
      </div>
    </nav>
  )
}
