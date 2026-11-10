import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdmin } from '@/lib/auth/is-admin'
import { RETURN_TO_PARAM } from '@/lib/auth/return-to'
import { toSessionCookie } from '@/lib/supabase/session-cookie'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  // Supabase hands over its no-store headers only with the first cookie write, so they are kept
  // here to survive supabaseResponse being rebuilt and to be copied onto redirects and rewrites.
  const cacheHeaders: Record<string, string> = {}

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, toSessionCookie(options)))
          Object.assign(cacheHeaders, headers)
          Object.entries(cacheHeaders).forEach(([key, value]) => supabaseResponse.headers.set(key, value))
        },
      },
    }
  )

  // Do not run code between createServerClient and
  // supabase.auth.getClaims(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  // IMPORTANT: If you remove getClaims() and you use server-side rendering
  // with the Supabase client, your users may be randomly logged out.
  const { data } = await supabase.auth.getClaims()
  const user = data?.claims

  // getClaims() may have refreshed the session onto supabaseResponse. Any other response has to
  // carry those cookies too, or the browser keeps the spent refresh token and is logged out. The
  // cache headers go with them, so a CDN never stores a response that sets one user's session.
  const withSession = (response: NextResponse) => {
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie))
    Object.entries(cacheHeaders).forEach(([key, value]) => response.headers.set(key, value))
    return response
  }

  // Whole path segments only, so e.g. /admin-guide isn't treated as part of /admin
  const isUnder = (path: string) =>
    request.nextUrl.pathname === path || request.nextUrl.pathname.startsWith(`${path}/`)

  // Check if user is trying to access auth pages
  const isAuthPage = isUnder('/login') || isUnder('/signup')

  // /admin is handled separately below (a 404 rather than a redirect)
  const isLoggedInPage = isUnder('/private') || isUnder('/account')

  const isAdminPage = isUnder('/admin')

  if (user && isAuthPage) {
    // User is logged in but trying to access auth pages - redirect to home
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return withSession(NextResponse.redirect(url))
  }

  // Anyone who isn't an admin gets a 404 for /admin, so the admin area isn't advertised. This has
  // to happen here: notFound() in the admin layout alone still lets the page render alongside it.
  if (isAdminPage) {
    const url = request.nextUrl.clone()

    let admin = false
    if (user) {
      try {
        admin = await isAdmin(supabase)
      } catch (error) {
        // A failed check is not a "no": show the error page rather than a misleading 404
        console.error('Admin check failed for', request.nextUrl.pathname, error)
        url.pathname = '/error'
        return withSession(NextResponse.rewrite(url, { request }))
      }
    }

    if (!admin) {
      url.pathname = '/404'
      return withSession(NextResponse.rewrite(url, { request }))
    }
  }

  if (!user && isLoggedInPage) {
    // Send them to log in, remembering the page they wanted so login can return them to it
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    url.searchParams.set(RETURN_TO_PARAM, `${request.nextUrl.pathname}${request.nextUrl.search}`)
    return withSession(NextResponse.redirect(url))
  }

  return supabaseResponse
}