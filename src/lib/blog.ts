/** What the blog index shows of a post: everything but its content. */
export type PostSummary = {
  id: string
  title: string
  slug: string
  excerpt: string | null
  created_at: string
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

const WORDS_PER_MINUTE = 200

/** Roughly how long a post takes to read, in whole minutes and never less than one. */
export function readingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}
