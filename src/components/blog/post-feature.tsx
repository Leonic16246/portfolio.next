import Link from 'next/link'
import Card from '@/components/card/card'
import PostThumbnail from '@/components/blog/post-thumbnail'
import PostDate from '@/components/post-date/post-date'
import type { PostSummary } from '@/lib/blog'

/** The headline post at the top of the blog index. */
export default function PostFeature({ post }: { post: PostSummary }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full rounded focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/60"
    >
      <Card>
        <article className="grid items-center gap-6 md:gap-10 md:grid-cols-2">
          {/* Above the text on small screens, to its left on wide ones */}
          {post.thumbnailUrl && (
            <PostThumbnail src={post.thumbnailUrl} sizes="(min-width: 1069px) 430px, (min-width: 768px) 290px, 90vw" preload />
          )}
          <div className={`flex flex-col gap-3 ${post.thumbnailUrl ? '' : 'md:col-span-2'}`}>
            <PostDate
              date={post.created_at}
              format="short"
              className="font-geist-mono text-sm uppercase text-white/60"
            />
            <h2 className="text-3xl md:text-5xl font-semibold text-white/90 break-words transition-colors group-hover:text-white">
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="mt-2 max-w-2xl text-base md:text-lg text-white/70">{post.excerpt}</p>
            )}
          </div>
        </article>
      </Card>
    </Link>
  )
}
