import Link from 'next/link'
import Card from '@/components/card/card'
import PostThumbnail from '@/components/blog/post-thumbnail'
import type { PostMonth } from '@/lib/blog'

interface PostTimelineProps {
  title: string
  months: PostMonth[]
}

/** A compact list of posts grouped by month, for the side of a blog page. */
export default function PostTimeline({ title, months }: PostTimelineProps) {
  return (
    <nav aria-labelledby="post-timeline">
      <Card>
        <h2 id="post-timeline" className="font-geist-mono text-sm uppercase text-white/90">
          {title}
        </h2>
        {months.map((month) => (
          <section key={month.label} className="mt-5">
            <h3 className="font-geist-mono text-sm uppercase text-white/75">
              {month.label}
            </h3>
            <ul className="mt-2">
              {month.posts.map(({ post, day }) => (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="group grid grid-cols-[1.75rem_1fr] gap-2 rounded py-2 focus-visible:outline-2 focus-visible:outline-white/60"
                  >
                    <span className="font-geist-mono text-sm text-white/60">{day}</span>
                    <span className="flex min-w-0 items-start gap-2">
                      {post.thumbnailUrl && <PostThumbnail src={post.thumbnailUrl} sizes="48px" className="mt-0.5 w-12 shrink-0" />}
                      <span className="min-w-0 text-sm text-white/80 break-words transition-colors group-hover:text-white">
                        {post.title}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Card>
    </nav>
  )
}
