import type { CodeField, CollectionConfig } from 'payload'

// The editor still grows with its lines, but never starts smaller than this many pixels. minHeight is
// a prop of Payload's code editor that the typings for a field's editorProps leave out.
const contentEditorProps = { minHeight: 480 } as NonNullable<CodeField['admin']>['editorProps']

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: { useAsTitle: 'title', defaultColumns: ['thumbnail', 'title', 'published', 'createdAt'] },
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
    // Payload's textarea grows with its text (field-sizing: content), starting at this many rows
    { name: 'excerpt', type: 'textarea', admin: { rows: 3 } },
    {
      name: 'content',
      type: 'code',
      required: true,
      // Kept as markdown so the site's existing renderer and old posts work unchanged
      admin: {
        language: 'markdown',
        editorProps: contentEditorProps,
      },
    },
    { name: 'published', type: 'checkbox', defaultValue: false, index: true },
    { name: 'thumbnail', type: 'upload', relationTo: 'media' },
    { name: 'author', type: 'relationship', relationTo: 'users' },
  ],
}
