import { test, expect } from '@playwright/test'

test('logged-out visitor to /admin is sent to the CMS login', async ({ page }) => {
  // /admin is Payload's admin, which does its own login; the Supabase proxy no longer gates it
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/login/)
  await expect(page.getByLabel(/email/i)).toBeVisible()
})
