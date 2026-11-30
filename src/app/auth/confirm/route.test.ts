// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from './route'

const verifyOtp = vi.hoisted(() => vi.fn())
vi.mock('@/lib/supabase/server', () => ({ createClient: async () => ({ auth: { verifyOtp } }) }))

/** Where the route redirects to. next/navigation's redirect() throws, carrying the target in its digest. */
async function redirectTarget(query: string): Promise<string> {
  try {
    await GET(new NextRequest(`https://site.example/auth/confirm?${query}`))
  } catch (error) {
    const digest = (error as { digest?: string }).digest ?? ''
    if (digest.startsWith('NEXT_REDIRECT')) return digest.split(';')[2]
    throw error
  }
  throw new Error('the route did not redirect')
}

beforeEach(() => {
  verifyOtp.mockReset()
  verifyOtp.mockResolvedValue({ error: null })
})

describe('GET /auth/confirm', () => {
  it('sends a confirmed user to the page they were after', async () => {
    expect(await redirectTarget('token_hash=t&type=email&next=/blog')).toBe('/blog')
  })

  it('sends them home instead of to another site', async () => {
    for (const next of ['//evil.example', '/%5Cevil.example', 'https://evil.example']) {
      expect(await redirectTarget(`token_hash=t&type=email&next=${next}`)).toBe('/')
    }
  })

  it('shows the error page when the link does not verify', async () => {
    verifyOtp.mockResolvedValue({ error: new Error('expired') })
    expect(await redirectTarget('token_hash=t&type=email&next=/blog')).toBe('/error')
  })
})
