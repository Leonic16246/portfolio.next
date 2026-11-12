import Link from 'next/link'
import Card from '@/components/card/card'
import PostThumbnail from '@/components/blog/post-thumbnail'
import PostDate from '@/components/post-date/post-date'

interface PostHeaderProps {
  title: string
  excerpt: string | null
  date: string
  /** The address of the post's thumbnail, if it has one. */
  thumbnailUrl: string | null
}

/** The top of a post: its thumbnail, where it sits in the site, its title, standfirst and date. */
export default function PostHeader({ title, excerpt, date, thumbnailUrl }: PostHeaderProps) {
  return (
    <Card>
      <div className="grid items-center gap-6 md:gap-10 md:grid-cols-2">
        {/* Above the text on small screens, to its left on wide ones */}
        {thumbnailUrl && (
          <PostThumbnail src={thumbnailUrl} sizes="(min-width: 1069px) 430px, (min-width: 768px) 290px, 90vw" preload />
        )}
        <div className={thumbnailUrl ? '' : 'md:col-span-2'}>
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
          <p className="mt-4 font-geist-mono text-sm uppercase text-white/60">
            <PostDate date={date} format="short" />
          </p>
        </div>
      </div>
    </Card>
  )
}
