import type { CollectionConfig } from 'payload'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'published', 'createdAt'] },
  access: {
    // The public sees published posts only; signed-in admins see drafts too
    read: ({ req }) => (req.user ? true : { published: { equals: true } }),
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'text', required: true, unique: true, index: true },
    {
      name: 'content',
      type: 'code',
      required: true,
      // Kept as markdown so the site's existing renderer and old posts work unchanged
      admin: { language: 'markdown' },
    },
    { name: 'excerpt', type: 'textarea' },
    { name: 'published', type: 'checkbox', defaultValue: false, index: true },
    { name: 'thumbnail', type: 'upload', relationTo: 'media' },
    { name: 'author', type: 'relationship', relationTo: 'users' },
  ],
}
