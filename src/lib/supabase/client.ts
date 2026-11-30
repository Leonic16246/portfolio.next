import { createBrowserClient, parseCookieHeader, serializeCookieHeader } from '@supabase/ssr'
import { toSessionCookie } from '@/lib/supabase/session-cookie'

export const createClient = () =>
  createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      // The library's own document.cookie handling, plus toSessionCookie on every write
      cookies: {
        getAll() {
          // Client components also render on the server, where there is no document
          if (typeof document === 'undefined') return []
          return parseCookieHeader(document.cookie).map(({ name, value }) => ({ name, value: value ?? '' }))
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            document.cookie = serializeCookieHeader(name, value, toSessionCookie(options))
          })
        },
      },
    }
  )
