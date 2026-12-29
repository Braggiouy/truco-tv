import { expect, test } from '@playwright/test'
import { PHONE } from './table'

test.use(PHONE)

test('a shared link explains how to start, and how to install it on a TV', async ({ page, request }) => {
  await page.goto('/')
  await expect(page.getByText(`${new URL(page.url()).host}/tv`)).toBeVisible()
  await page.getByRole('link', { name: 'Instalalo en la tele' }).click()
  await expect(page.getByRole('heading', { name: 'Truco en tu tele' })).toBeVisible()

  for (const file of ['/truco.apk', '/truco.wgt', '/truco.ipk']) {
    await expect(page.locator(`a[href="${file}"]`).first()).toBeVisible()
    const body = await (await request.get(file)).body()
    // Zip files, except LG's. A missing one would answer with a page.
    expect(body.subarray(0, 2).toString()).toBe(file.endsWith('.ipk') ? '!<' : 'PK')
  }
})

test('the QR code goes straight to sitting down', async ({ page }) => {
  await page.goto('/?sala=ABCD')
  await expect(page.getByRole('button', { name: 'Sentarme' })).toBeVisible()
  await expect(page.locator('.steps')).toHaveCount(0)
})
