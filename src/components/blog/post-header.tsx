import Link from 'next/link'
import Card from '@/components/card/card'
import PostDate from '@/components/post-date/post-date'

interface PostHeaderProps {
  title: string
  excerpt: string | null
  date: string
  readingMinutes: number
}

/** The top of a post: where it sits in the site, its title, standfirst and meta line. */
export default function PostHeader({ title, excerpt, date, readingMinutes }: PostHeaderProps) {
  return (
    <Card>
      {/* py-3 brings the link up to a 44px touch target; -my-3 keeps it from pushing the layout */}
      <Link
        href="/blog"
        className="inline-block font-geist-mono text-sm uppercase text-white/60 transition-colors duration-150 hover:text-white/90 rounded focus-visible:outline-2 focus-visible:outline-white/60"
      >
        ← Blog
      </Link>
      <h1 className="mt-4 text-3xl md:text-4xl font-semibold text-white/90 break-words">
        {title}
      </h1>
      {excerpt && (
        <p className="mt-4 border-white/25  text-base md:text-lg text-white/70">
          {excerpt}
        </p>
      )}
      {/* Stacked on phones, where the two no longer fit on one line and the dot would be left hanging */}
      <p className="mt-4 flex flex-col gap-x-2 gap-y-1 sm:flex-row font-geist-mono text-sm uppercase text-white/60">
        <PostDate date={date} format="short" />
        <span aria-hidden="true" className="hidden sm:inline">·</span>
        <span>{readingMinutes} min read</span>
      </p>
    </Card>
  )
}
