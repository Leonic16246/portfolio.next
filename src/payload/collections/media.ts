import type { CollectionConfig } from 'payload'

/** Images for posts, such as thumbnails. */
export const Media: CollectionConfig = {
  slug: 'media',
  access: { read: () => true },
  upload: {
    // SVG is left out on purpose: it can carry scripts, and uploads are served publicly
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif'],
  },
  fields: [{ name: 'alt', type: 'text' }],
}
