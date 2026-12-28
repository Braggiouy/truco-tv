import { expect, test } from '@playwright/test'

test('plays a hand against the bot, without a server', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (request) => request.url().includes('/api/') && calls.push(request.url()))

  await page.goto('/solo')
  await page.getByLabel('Tu nombre').fill('Ana')
  await page.getByRole('button', { name: 'Empezar' }).click()
  await expect(page.locator('.held')).toHaveCount(3)

  const handEnded = page.getByRole('heading', { name: 'Se reparte de nuevo' })
  const yourMove = page.locator('.held:enabled, .calls .action').first()
  await expect(async () => {
    if (await handEnded.isVisible()) return
    await expect(yourMove).toBeVisible({ timeout: 3_000 })
    const simple = page.getByRole('button', { name: /^(No quiero|Flor)$/ })
    if (await simple.isVisible()) await simple.click({ timeout: 500 })
    else for (let tap = 0; tap < 2; tap++) await page.locator('.held').first().click({ timeout: 500 })
    await expect(handEnded).toBeVisible({ timeout: 100 })
  }).toPass({ timeout: 25_000, intervals: [100] })

  await expect(page.locator('.held')).toHaveCount(3, { timeout: 8_000 })
  expect(calls).toEqual([])
})
