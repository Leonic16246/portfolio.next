import type { CollectionConfig, PayloadRequest } from 'payload'

/**
 * The media the public site shows: published posts' thumbnails and project images. Worked out once per
 * request, since every image the request reads is checked against it.
 */
export async function publicMediaIds(req: PayloadRequest): Promise<(number | string)[]> {
  const cached = req.context.publicMediaIds
  if (Array.isArray(cached)) return cached

  // One after the other, as both run on the request's database transaction
  const posts = await req.payload.find({
    collection: 'posts',
    where: { and: [{ published: { equals: true } }, { thumbnail: { exists: true } }] },
    select: { thumbnail: true },
    depth: 0,
    pagination: false,
    req,
  })
  const projects = await req.payload.find({
    collection: 'projects',
    where: { image: { exists: true } },
    select: { image: true },
    depth: 0,
    pagination: false,
    req,
  })

  const ids = new Set<number | string>()
  for (const { thumbnail } of posts.docs as { thumbnail?: unknown }[]) if (typeof thumbnail === 'number' || typeof thumbnail === 'string') ids.add(thumbnail)
  for (const { image } of projects.docs as { image?: unknown }[]) if (typeof image === 'number' || typeof image === 'string') ids.add(image)
  const result = [...ids]
  req.context.publicMediaIds = result
  return result
}

/** Images for posts, such as thumbnails. */
export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    // Signed-in admins see every upload. Visitors see only what the site shows; otherwise listing
    // /payload-api/media would give away draft posts' thumbnails and the titles kept in their alt text.
    read: async ({ req }) => {
      if (req.user) return true
      const ids = await publicMediaIds(req)
      return ids.length ? { id: { in: ids } } : false
    },
  },
  upload: {
    // SVG is left out on purpose: it can carry scripts, and uploads are served publicly
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
  fields: [{ name: 'alt', type: 'text' }],
}
