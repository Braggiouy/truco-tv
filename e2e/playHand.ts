import { expect, type Page } from '@playwright/test'

/** Plays against the bot, throwing cards and refusing calls, until the hand ends. */
export async function playHand(page: Page) {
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
}
