import { expect, test } from '@playwright/test'
import { openTable, pressBack } from './table'

test('Back asks before leaving, from the menu and in the middle of a match', async ({ browser }) => {
  const { tv } = await openTable(browser)
  await tv.evaluate(() => {
    window.close = () => void (document.title = 'Closed')
  })
  const dialog = tv.getByRole('dialog', { name: 'Salir del juego' })
  const focused = tv.locator('.focused')

  await pressBack(tv)
  await expect(focused).toHaveText('Volver')
  for (const key of ['ArrowUp', 'ArrowDown', 'ArrowLeft']) await tv.keyboard.press(key)
  await expect(focused).toHaveText('Volver')
  await tv.keyboard.press('Enter')
  await expect(dialog).toBeHidden()
  await expect(focused).toHaveText('Empezar')
  await tv.keyboard.press('Enter')
  await expect(tv.locator('.table')).toBeVisible()
  await pressBack(tv)
  await expect(focused).toHaveText('Seguir jugando')
  await tv.keyboard.press('Enter')
  await expect(dialog).toBeHidden()

  await pressBack(tv)
  await expect(focused).toHaveText('Seguir jugando')
  await pressBack(tv)
  await expect(dialog).toBeHidden()
  await expect(tv).toHaveTitle('Truco TV')

  await pressBack(tv)
  await expect(focused).toHaveText('Seguir jugando')
  await tv.keyboard.press('ArrowRight')
  await expect(focused).toHaveText('Apagar la música')
  await tv.keyboard.press('Enter')
  await expect(focused).toHaveText('Poner música')
  await tv.keyboard.press('ArrowRight')
  await expect(focused).toHaveText('Salir')
  await tv.keyboard.press('Enter')
  await expect(tv).toHaveTitle('Closed')
})
