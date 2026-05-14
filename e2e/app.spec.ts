import { test, expect } from '@playwright/test'

test.describe('App Shell', () => {
  test('loads home page', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Summer Activity Buddy/)
  })

  test('bottom navigation is present', async ({ page }) => {
    await page.goto('/')
    const nav = page.getByRole('navigation', { name: /main navigation/i })
    await expect(nav).toBeVisible()
  })

  test('can navigate to Activities library', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /activities/i }).click()
    await expect(page.getByRole('heading', { name: /activity library/i })).toBeVisible()
  })

  test('can navigate to Badges page', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /badges/i }).click()
    await expect(page.getByRole('heading', { name: /badges/i })).toBeVisible()
  })

  test('can navigate to Settings', async ({ page }) => {
    await page.goto('/')
    await page.getByRole('link', { name: /settings/i }).click()
    await expect(page.getByRole('heading', { name: /settings/i })).toBeVisible()
  })

  test('skip link is present for keyboard users', async ({ page }) => {
    await page.goto('/')
    const skipLink = page.getByRole('link', { name: /skip to main content/i })
    await expect(skipLink).toBeAttached()
  })
})

test.describe('PWA / Offline', () => {
  test('app loads manifest link', async ({ page }) => {
    await page.goto('/')
    const manifest = await page.$('link[rel="manifest"]')
    expect(manifest).not.toBeNull()
  })

  test('app loads theme-color meta', async ({ page }) => {
    await page.goto('/')
    const themeColor = await page.$('meta[name="theme-color"]')
    expect(themeColor).not.toBeNull()
  })

  test('app shell renders when offline', async ({ page, context }) => {
    await page.goto('/')
    // Put browser offline
    await context.setOffline(true)
    await page.reload()
    // Service worker should serve shell from cache — check nav still present
    await expect(page.getByRole('navigation', { name: /main navigation/i })).toBeVisible()
    await context.setOffline(false)
  })
})

test.describe('Activity Library', () => {
  test('shows activities after load', async ({ page }) => {
    await page.goto('/library')
    // Wait for skeleton to disappear and activities to appear
    await page.waitForSelector('[aria-label*="activities"]', { timeout: 5000 })
  })

  test('search input is accessible', async ({ page }) => {
    await page.goto('/library')
    const searchInput = page.getByRole('searchbox')
    await expect(searchInput).toBeVisible()
  })
})

test.describe('Settings', () => {
  test('export button is clickable', async ({ page }) => {
    await page.goto('/settings')
    await expect(page.getByRole('button', { name: /export backup/i })).toBeEnabled()
  })

  test('privacy policy link navigates correctly', async ({ page }) => {
    await page.goto('/settings')
    const link = page.getByRole('link', { name: /privacy policy/i })
    await expect(link).toHaveAttribute('href', '/privacy-policy.html')
  })
})
