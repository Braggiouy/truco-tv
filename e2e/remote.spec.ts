import { expect, test } from '@playwright/test'

test('the remote always has somewhere to be, and follows the selected options', async ({ page }) => {
  await page.goto('/tv')
  const focused = page.locator('.focused')
  const press = async (key: string, expected: string) => {
    await page.keyboard.press(key)
    await expect(focused).toHaveText(expected)
  }

  await expect(focused).toHaveText('Uruguayo')
  await press('ArrowRight', 'Argentino')
  await press('Enter', 'Argentino')
  await expect(page.getByRole('button', { name: 'Sin flor' })).toHaveAttribute('aria-pressed', 'true')
  await press('ArrowDown', 'Uno contra uno')
  await press('ArrowDown', '30 puntos')
  await press('ArrowDown', 'Sin flor')
  await press('ArrowDown', 'Sin flor')
  await press('ArrowUp', '30 puntos')
  await press('ArrowUp', 'Uno contra uno')
  await press('ArrowUp', 'Argentino')
})
