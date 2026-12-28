import { expect, type Browser, type Page } from '@playwright/test'

export const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }

export async function sitDown(browser: Browser, url: string, name: string): Promise<Page> {
  const page = await (await browser.newContext(PHONE)).newPage()
  await page.goto(url)
  await page.getByLabel('Tu nombre').fill(name)
  await page.getByRole('button', { name: 'Sentarme' }).click()
  // Taking over from someone who left goes straight to their cards.
  await expect(page.getByText('Ya estás en la mesa').or(page.locator('.hand'))).toBeVisible()
  return page
}

/** Opens a table on the TV with everyone seated. */
export async function openTable(browser: Browser, names = ['Ana', 'Beto']) {
  const tv = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage()
  await tv.goto('/tv')
  if (names.length === 4) await button(tv, '2 contra 2').click()
  const invite = tv.getByRole('link', { name: 'Sentarme a la mesa' })
  const { search } = new URL((await invite.getAttribute('href'))!)
  const phones: Page[] = []
  for (const name of names) phones.push(await sitDown(browser, `/${search}`, name))
  return { tv, phones, search }
}

/** Back on LG's remote. */
export const pressBack = (tv: Page) =>
  tv.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: 461, cancelable: true })))

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
