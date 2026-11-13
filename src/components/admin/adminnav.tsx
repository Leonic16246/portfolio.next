import Link from 'next/link'

const adminLinks = [
  { href: '/admin', label: 'Dashboard' },
  // Posts are edited in the Payload admin
  { href: '/cms/collections/posts', label: 'Posts' },
  { href: '/cms/collections/posts/create', label: 'Write' },
]

const linkClass = 'font-geist-mono text-sm uppercase text-white/80 hover:text-white transition-colors'

export default function AdminNav({ email }: { email?: string }) {
  return (
    <nav className="flex flex-wrap items-center justify-between">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
        {adminLinks.map(({ href, label }) => (
          <Link key={href} href={href} className={linkClass}>
            {label}
          </Link>
        ))}
      </div>
      <div className="flex min-w-0 items-center gap-6">
        <span className="min-w-0 font-geist-mono text-sm text-white/60 truncate">
          {email}
        </span>
        <Link href="/blog" className={linkClass}>
          View Blog
        </Link>
      </div>
    </nav>
  )
}
