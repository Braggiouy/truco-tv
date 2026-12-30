import { expect, test } from '@playwright/test'

test('the remote always has somewhere to be, and follows the selected options', async ({ page }) => {
  await page.goto('/tv')
  const focused = page.locator('.focused')
  const press = async (key: string, expected: string) => {
    await page.keyboard.press(key)
    await expect(focused).toHaveText(expected)
  }

  await expect(focused).toHaveText('Uruguayo')
  await press('ArrowDown', '1 contra 1')
  await press('ArrowDown', '30 puntos')
  await press('ArrowDown', 'Con flor')
  await press('ArrowRight', 'Sin flor')
  await press('Enter', 'Sin flor')
  await expect(page.getByRole('button', { name: 'Sin flor' })).toHaveAttribute('aria-pressed', 'true')
  await press('ArrowUp', '30 puntos')
  await press('ArrowUp', '1 contra 1')
  await press('ArrowUp', 'Uruguayo')
  await press('ArrowRight', 'Argentino')
  await press('Enter', 'Argentino')
  await expect(page.getByRole('button', { name: 'Argentino' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('button', { name: /flor/i })).toHaveCount(0)
  await press('ArrowDown', '1 contra 1')
  await press('ArrowDown', '30 puntos')
  await press('ArrowDown', 'Sí')
  await press('ArrowRight', 'No')
  await press('Enter', 'No')
  await press('ArrowDown', 'No')
  await press('ArrowUp', '30 puntos')
  await press('ArrowUp', '1 contra 1')
  await press('ArrowUp', 'Argentino')

  await page.reload()
  await expect(page.getByRole('button', { name: 'No', exact: true })).toHaveAttribute('aria-pressed', 'true')
})
