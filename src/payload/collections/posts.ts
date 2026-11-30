import type { CodeField, CollectionConfig, TextFieldSingleValidation } from 'payload'

/**
 * A slug ends the post's address, /blog/<slug>, and links are built from it as is, so it is kept to
 * lowercase letters, numbers and single dashes. Anything like / # ? or % would point somewhere else.
 */
export const validateSlug: TextFieldSingleValidation = (value) => {
  if (!value) return 'Every post needs a slug.'
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) ? true : 'Use lowercase letters, numbers and single dashes, e.g. my-first-post.'
}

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
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: validateSlug,
      admin: { description: "The end of the post's address, e.g. my-first-post." },
    },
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
