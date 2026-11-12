import { postImageUrl } from '@/lib/post-images'

/** A post as the blog index selects it from the database: everything but its content. */
export type PostSummaryRow = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  created_at: string
  /** Where the thumbnail is in the post images bucket, if the post has one. */
  thumbnail_path: string | null
}

/** What the blog index shows of a post. */
export type PostSummary = Omit<PostSummaryRow, 'thumbnail_path'> & {
  /** The address of the thumbnail, if the post has one. */
  thumbnailUrl: string | null
}

export function toPostSummary({ thumbnail_path, ...post }: PostSummaryRow): PostSummary {
  return { ...post, thumbnailUrl: thumbnail_path ? postImageUrl(thumbnail_path) : null }
}

export type PostMonth = {
  /** e.g. "Nov 2026" */
  label: string
  posts: { post: PostSummary; day: string }[]
}

// The same zone PostDate shows, so a post never lands in a different month here than on its card
const TIME_ZONE = 'Pacific/Auckland'
const monthFormat = new Intl.DateTimeFormat('en-NZ', { month: 'short', year: 'numeric', timeZone: TIME_ZONE })
const dayFormat = new Intl.DateTimeFormat('en-NZ', { day: '2-digit', timeZone: TIME_ZONE })

/**
 * Groups posts into consecutive months, keeping the order they came in. Posts with a malformed
 * date are left out, as they have no month to go under.
 */
export function groupPostsByMonth(posts: PostSummary[]): PostMonth[] {
  const months: PostMonth[] = []
  for (const post of posts) {
    const date = new Date(post.created_at)
    if (isNaN(date.getTime())) continue

    const label = monthFormat.format(date)
    const entry = { post, day: dayFormat.format(date) }
    const current = months[months.length - 1]
    if (current?.label === label) current.posts.push(entry)
    else months.push({ label, posts: [entry] })
  }
  return months
}
