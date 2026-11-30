import { Forbidden, type CollectionBeforeOperationHook, type CollectionConfig } from 'payload'

/**
 * While there are no users, Payload offers its create-first-user page to anyone who opens /admin, so the
 * first visitor would become the admin. Accounts are only made by a signed-in admin, or from the server
 * through the local API (npm run cms -- create-admin).
 */
export const blockPublicSignup: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation === 'create' && !req.user && req.payloadAPI !== 'local') throw new Forbidden(req.t)
  return args
}

/** The people who can sign in to the Payload admin. Separate from the site's Supabase accounts. */
export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email' },
  auth: true,
  hooks: { beforeOperation: [blockPublicSignup] },
  fields: [],
}
