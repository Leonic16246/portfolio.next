import type { PostSummary } from '@/lib/blog'

/** The media doc behind a thumbnail. Only the field the site reads. */
type ThumbnailDoc = { url?: string | null }

/** A post as Payload returns it from the posts collection, narrowed to the fields the site reads. */
export type PostDoc = {
  id: number | string
  title: string
  slug: string
  content: string
  excerpt?: string | null
  createdAt: string
  /** The media doc when populated, or its bare id when the doc could not be found. */
  thumbnail?: ThumbnailDoc | number | string | null
}

/** A post with everything the post page shows. */
export type PublishedPost = PostSummary & { content: string }

function thumbnailUrl(thumbnail: PostDoc['thumbnail']): string | null {
  return typeof thumbnail === 'object' && thumbnail?.url ? thumbnail.url : null
}

export function toPostSummary(doc: PostDoc): PostSummary {
  return {
    id: String(doc.id),
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt ?? null,
    created_at: doc.createdAt,
    thumbnailUrl: thumbnailUrl(doc.thumbnail),
  }
}

export function toPublishedPost(doc: PostDoc): PublishedPost {
  return { ...toPostSummary(doc), content: doc.content }
}
