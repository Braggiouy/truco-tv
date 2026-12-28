/**
 * Plays a little and saves the README screenshots. Needs the game running:
 * npm run dev, then npm run screenshots (or BASE_URL=… to use a deployed one).
 */
import { chromium, type Page } from '@playwright/test'

const { BASE_URL = 'http://localhost:5173' } = process.env
const FOLDER = 'docs/screenshots'
const WIDE = { viewport: { width: 1280, height: 720 } }
const PHONE = { viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }

const browser = await chromium.launch({ channel: 'chrome' })
const open = async (options: object, path: string) => {
  const page = await (await browser.newContext(options)).newPage()
  await page.goto(BASE_URL + path)
  return page
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const save = (page: Page, name: string) => page.screenshot({ path: `${FOLDER}/${name}.png` })

async function playCard(page: Page) {
  const card = page.locator('.held:enabled').first()
  await card.click()
  await card.click()
}

/** Answers and sings when needed, and otherwise plays a card. */
async function move(page: Page) {
  for (const name of ['Flor', 'No quiero']) {
    if (await button(page, name).isVisible()) return button(page, name).click()
  }
  if (await page.locator('.held:enabled').first().isVisible()) await playCard(page)
}

async function untilCardsPlayed(count: number, table: Page, players: Page[]) {
  while ((await table.locator('.played .card').count()) < count) {
    for (const player of players) await move(player)
    await table.waitForTimeout(300)
  }
}

async function tvAndPhone() {
  const tv = await open(WIDE, '/tv')
  const { search } = new URL((await tv.getByRole('link').getAttribute('href'))!)
  const phones: Page[] = []
  for (const name of ['Ana', 'Beto']) {
    const phone = await open(PHONE, `/${search}`)
    await phone.getByLabel('Tu nombre').fill(name)
    await button(phone, 'Sentarme').click()
    await phone.getByText('Ya estás en la mesa').waitFor()
    phones.push(phone)
  }
  await button(tv, 'Empezar').click()
  await phones[0].locator('.held').first().waitFor()
  const isFirst = await phones[0].locator('.held:enabled').first().isVisible()
  await save(phones[isFirst ? 0 : 1], 'phone')
  await untilCardsPlayed(3, tv, phones)
  await tv.waitForTimeout(500)
  await save(tv, 'tv')
}

async function solo() {
  const page = await open(WIDE, '/solo')
  await page.getByLabel('Tu nombre').fill('Ana')
  await button(page, 'Empezar').click()
  await untilCardsPlayed(2, page, [page])
  await page.waitForTimeout(500)
  await save(page, 'solo')
}

await Promise.all([tvAndPhone(), solo()])
await browser.close()
