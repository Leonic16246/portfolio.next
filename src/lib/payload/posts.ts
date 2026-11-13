import { cache } from 'react'
import type { PostSummary } from '@/lib/blog'
import { getPayloadClient } from './client'
import { toPostSummary, toPublishedPost, type PostDoc, type PublishedPost } from './post-docs'

/** Every published post, newest first. */
export async function getPublishedPosts(): Promise<PostSummary[]> {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { published: { equals: true } },
    sort: '-createdAt',
    // Depth 1 fills in the thumbnail's media doc, which is where its address is
    depth: 1,
    pagination: false,
    // The collection's read rule then also keeps unpublished posts out, whatever the query says
    overrideAccess: false,
  })
  // Payload's types are not generated for this project, so the docs are narrowed by hand
  return (docs as unknown as PostDoc[]).map(toPostSummary)
}

/**
 * The published post with this slug, or null. Cached for the length of a request, so the page and
 * its metadata share one query.
 */
export const getPublishedPost = cache(async (slug: string): Promise<PublishedPost | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'posts',
    where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] },
    depth: 1,
    limit: 1,
    pagination: false,
    overrideAccess: false,
  })
  const doc = docs[0] as unknown as PostDoc | undefined
  return doc ? toPublishedPost(doc) : null
})

/** How many posts there are, for the admin dashboard. Counts drafts too, so it is for admins only. */
export async function getPostCounts(): Promise<{ total: number; published: number; drafts: number }> {
  const payload = await getPayloadClient()
  const [total, published] = await Promise.all([
    payload.count({ collection: 'posts', overrideAccess: true }),
    payload.count({ collection: 'posts', where: { published: { equals: true } }, overrideAccess: true }),
  ])
  return { total: total.totalDocs, published: published.totalDocs, drafts: total.totalDocs - published.totalDocs }
}
