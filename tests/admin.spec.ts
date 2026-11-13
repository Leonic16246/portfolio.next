import { test, expect } from '@playwright/test'

test('logged-out user gets a 404 from the admin', async ({ page }) => {
  // The proxy (src/lib/supabase/proxy.ts) rewrites unauthenticated visits
  // to /admin/* to Next's 404 before any admin UI renders.
  const response = await page.goto('/admin')
  expect(response?.status()).toBe(404)
  await expect(page).toHaveURL('/admin')
  await expect(page.getByText('This page could not be found.')).toBeVisible()
  await expect(page.getByText('Admin Dashboard')).not.toBeVisible()
})
