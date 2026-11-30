import type { CollectionConfig } from 'payload'

export const Projects: CollectionConfig = {
  slug: 'projects',
  // Drag the rows in the list to reorder them; the projects and home pages show them in that order
  orderable: true,
  admin: { useAsTitle: 'title', defaultColumns: ['image', 'title', 'featured', 'source'] },
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'skills', type: 'text', hasMany: true, admin: { description: 'Press Enter after each one.' } },
    { name: 'source', type: 'text', admin: { description: 'Link to the source code or the live site. Leave empty for no button.' } },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: { position: 'sidebar', description: 'Also show it on the home page. Every project is on the projects page.' },
    },
  ],
}
