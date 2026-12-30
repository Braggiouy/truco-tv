import { expect, test } from '@playwright/test'
import { playHand } from './playHand'

test('plays a hand against the bot, without a server', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (request) => request.url().includes('/api/') && calls.push(request.url()))

  await page.goto('/solo')
  await page.getByLabel('Tu nombre').fill('Ana')
  await page.getByRole('button', { name: 'Sin flor' }).click()
  await page.getByRole('button', { name: 'Empezar' }).click()
  await expect(page.locator('.held')).toHaveCount(3)

  await expect(page.getByText('de envido')).toBeVisible()
  await playHand(page)
  await expect(page.locator('.held')).toHaveCount(3, { timeout: 8_000 })
  expect(calls).toEqual([])
})
