import type { CookieOptions } from '@supabase/ssr'

/**
 * Turns an auth cookie into a session cookie, which the browser drops when it is closed, so
 * users have to log in again next time. Supabase always asks for a 400-day lifetime, and a
 * cookie with no lifetime is a session cookie. Deletions (maxAge 0) are passed through as is.
 */
export function toSessionCookie(options: CookieOptions): CookieOptions {
  if (options.maxAge === 0) return options
  const sessionOptions = { ...options }
  delete sessionOptions.maxAge
  delete sessionOptions.expires
  return sessionOptions
}
