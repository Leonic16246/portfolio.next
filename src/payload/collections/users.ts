import type { CollectionConfig } from 'payload'

/** The people who can sign in to the Payload admin. Separate from the site's Supabase accounts. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: true,
  fields: [],
}
