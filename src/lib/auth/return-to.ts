// Query parameter carrying the page to go back to after logging in
export const RETURN_TO_PARAM = 'next'

// Only used to resolve relative paths; it never appears in the result
const PLACEHOLDER_ORIGIN = 'http://localhost'

/**
 * The same-site path to send someone to after logging in. The value comes from the URL, so
 * anything that isn't a path on this site (e.g. //evil.example) falls back to the home page.
 */
export function safeReturnTo(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/')) return '/'
  try {
    const url = new URL(value, PLACEHOLDER_ORIGIN)
    if (url.origin !== PLACEHOLDER_ORIGIN) return '/'
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return '/'
  }
}
