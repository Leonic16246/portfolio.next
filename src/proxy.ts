import { type NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - admin and payload-api (Payload's admin and API, which do their own auth). Running the proxy
     *   there would also cap upload bodies at the proxy's buffer size.
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|admin(?:/|$)|payload-api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}