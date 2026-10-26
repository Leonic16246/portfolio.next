import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { isAdmin } from '@/lib/auth/is-admin'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) => supabaseResponse.cookies.set(name, value, options))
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
  // carry those cookies too, or the browser keeps the spent refresh token and is logged out.
  const withSession = (response: NextResponse) => {
    supabaseResponse.cookies.getAll().forEach((cookie) => response.cookies.set(cookie))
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
    if (!user || !(await isAdmin(supabase))) {
      const url = request.nextUrl.clone()
      url.pathname = '/404'
      return withSession(NextResponse.rewrite(url, { request }))
    }
  }

  if (!user && isLoggedInPage) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return withSession(NextResponse.redirect(url))
  }

  return supabaseResponse
}