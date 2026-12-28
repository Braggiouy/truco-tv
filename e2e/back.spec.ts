import { expect, test } from '@playwright/test'
import { button, openTable } from './table'

test('Back leaves from the menu, but asks first in the middle of a match', async ({ browser }) => {
  const { tv } = await openTable(browser)
  await tv.evaluate(() => {
    window.close = () => void (document.title = 'Closed')
  })
  const pressBack = () =>
    tv.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 461, cancelable: true })))
  const dialog = tv.getByRole('dialog', { name: 'Salir del juego' })
  const focused = tv.locator('.focused')

  await button(tv, 'Empezar').click()
  await expect(tv.locator('.table')).toBeVisible()
  await pressBack()
  await expect(focused).toHaveText('Seguir jugando')
  await tv.keyboard.press('Enter')
  await expect(dialog).toBeHidden()

  await pressBack()
  await expect(focused).toHaveText('Seguir jugando')
  await pressBack()
  await expect(dialog).toBeHidden()
  await expect(tv).toHaveTitle('Truco TV')

  await pressBack()
  await expect(focused).toHaveText('Seguir jugando')
  await tv.keyboard.press('ArrowRight')
  await expect(focused).toHaveText('Salir')
  await tv.keyboard.press('Enter')
  await expect(tv).toHaveTitle('Closed')
})
