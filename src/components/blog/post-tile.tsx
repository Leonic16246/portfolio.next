import Link from 'next/link'
import Card from '@/components/card/card'
import PostDate from '@/components/post-date/post-date'
import type { PostSummary } from '@/lib/blog'

/** A post as one compact tile in the blog index grid. */
export default function PostTile({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60"
    >
      <Card>
        <article className="flex flex-col gap-2">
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
        </article>
      </Card>
    </Link>
  )
}
