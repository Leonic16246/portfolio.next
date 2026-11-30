import type { CollectionConfig, NumberFieldSingleValidation } from 'payload'

/**
 * A build's number is a whole number, 0 or more, since /pc/<number> only matches digits. It may be
 * empty only while a new build is being made, because the hook below fills it in before saving.
 */
export const validatePcId: NumberFieldSingleValidation = (value, { operation }) => {
  if (value == null) return operation === 'create' ? true : 'Every build needs a number.'
  return Number.isInteger(value) && value >= 0 ? true : 'Use a whole number, 0 or more.'
}

export const PC: CollectionConfig = {
  slug: 'pc',
  labels: { singular: 'PC build', plural: 'PC builds' },
  admin: { useAsTitle: 'name', defaultColumns: ['pcId', 'name', 'cpu', 'gpu', 'note'] },
  defaultSort: 'pcId',
  access: {
    read: () => true,
    create: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeValidate: [
      // A new build gets the next free number, so it needs none typed in
      async ({ data, operation, req }) => {
        if (operation !== 'create' || data?.pcId != null) return data
        const { docs } = await req.payload.find({
          collection: 'pc',
          // Postgres sorts empty numbers first in a descending sort, so only numbered builds are looked at
          where: { pcId: { exists: true } },
          sort: '-pcId',
          limit: 1,
          depth: 0,
          pagination: false,
          req,
        })
        const highest = typeof docs[0]?.pcId === 'number' ? docs[0].pcId : -1
        return { ...data, pcId: highest + 1 }
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'cpu', type: 'text' },
    { name: 'gpu', type: 'text' },
    { name: 'note', type: 'text' },
    {
      // The number in the build's address, /pc/<number>. Kept apart from Payload's own id so the
      // addresses of the builds that existed before the CMS did not change.
      name: 'pcId',
      type: 'number',
      unique: true,
      index: true,
      validate: validatePcId,
      admin: { position: 'sidebar', description: "The number in the build's address. Leave empty on a new build to use the next free one." },
    },
  ],
}
