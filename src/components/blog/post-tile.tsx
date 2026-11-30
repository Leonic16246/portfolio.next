import Link from 'next/link'
import Card from '@/components/card/card'
import PostThumbnail from '@/components/blog/post-thumbnail'
import PostDate from '@/components/post-date/post-date'
import type { PostSummary } from '@/lib/blog'

/** A post as one row in the blog index: its thumbnail beside the text, or above it on small screens. */
export default function PostTile({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60"
    >
      <Card>
        <article className={`grid items-center gap-4 sm:gap-6 ${post.thumbnailUrl ? 'sm:grid-cols-[14rem_minmax(0,1fr)]' : ''}`}>
          {post.thumbnailUrl && (
            <PostThumbnail src={post.thumbnailUrl} sizes="(min-width: 640px) 224px, 90vw" />
          )}
          <div className="flex flex-col gap-2">
            <PostDate
              date={post.created_at}
              format="short"
              className="font-geist-mono text-xs uppercase text-white/60"
            />
            <h2 className="text-lg font-semibold text-white/90 break-words transition-colors group-hover:text-white">
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="text-sm text-white/70 line-clamp-3">{post.excerpt}</p>
            )}
          </div>
        </article>
      </Card>
    </Link>
  )
}
