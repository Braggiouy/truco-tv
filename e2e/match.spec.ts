import { expect, test, type Page } from '@playwright/test'
import { playHand } from './playHand'
import { button, openTable, PHONE, pressBack, sitDown } from './table'

/** The phone whose turn it is, and the other one. */
async function byTurn([ana, beto]: Page[]) {
  await expect(ana.getByRole('heading')).toHaveText(/Te toca|Esperá/)
  return (await ana.getByRole('heading').textContent()) === 'Te toca' ? [ana, beto] : [beto, ana]
}

async function playFirstCard(page: Page) {
  const held = page.locator('.held')
  const cards = await held.count()
  await held.first().click()
  await held.first().click()
  // Until the server answers, this phone still says it is its turn.
  await expect(held).toHaveCount(cards - 1)
}

const cardsOf = (page: Page) =>
  page.locator('.held .card').evaluateAll((cards) => cards.map((card) => card.ariaLabel))

async function startWithoutFlor(tv: Page) {
  await button(tv, 'Argentino').click()
  await expect(button(tv, 'Argentino')).toHaveAttribute('aria-pressed', 'true')
  await button(tv, 'Empezar').click()
}

test('plays a hand, survives a reload and deals again', async ({ browser }) => {
  const { tv, phones } = await openTable(browser)
  await startWithoutFlor(tv)

  const [first, second] = await byTurn(phones)
  await playFirstCard(first)
  await expect(tv.locator('.played .card')).toHaveCount(1)

  const before = await cardsOf(second)
  await second.reload()
  await expect(second.locator('.held')).toHaveCount(3)
  expect(await cardsOf(second)).toEqual(before)

  await button(second, 'Truco').click()
  await expect(first.getByRole('heading')).toHaveText('Te cantaron truco')
  await expect(tv.locator('.speech')).toHaveText(/(Ana|Beto)¡.*truco/i)
  await button(first, 'Quiero').click()
  await expect(tv.getByText('La mano vale 2')).toBeVisible()

  await button(second, 'Irme al mazo').click()
  await button(second, 'Tocá de nuevo para irte').click()
  await expect(tv.getByRole('status')).toHaveText(/suma 2 puntos/)
  await expect(first.locator('.held')).toHaveCount(3, { timeout: 15_000 })
  await expect(tv.locator('.played .card')).toHaveCount(0)
})

test('ends the match and starts a rematch with the remote', async ({ browser }) => {
  const { tv, phones } = await openTable(browser)
  await startWithoutFlor(tv)

  const [first, second] = await byTurn(phones)
  await button(first, 'Falta envido').click()
  await button(second, 'Quiero').click()
  await expect(tv.getByRole('heading', { name: /¡Ganó/ })).toBeVisible()

  await pressBack(tv)
  await expect(tv.locator('.focused')).toHaveText('Volver')
  await tv.keyboard.press('Enter')
  await expect(tv.locator('.focused')).toHaveText('Revancha')

  await tv.keyboard.press('Enter')
  await expect(tv.getByRole('heading', { name: /¡Ganó/ })).toBeHidden()
  await byTurn(phones)
})

test('turns away a third player and an unknown code', async ({ browser }) => {
  const { search } = await openTable(browser)
  const page = await (await browser.newContext(PHONE)).newPage()
  await page.goto(`/${search}`)
  await page.getByLabel('Tu nombre').fill('Carla')
  await button(page, 'Sentarme').click()
  await expect(page.getByRole('alert')).toHaveText('Esa mesa ya está completa.')

  await page.getByLabel('Código de la mesa').fill('AAAA')
  await button(page, 'Sentarme').click()
  await expect(page.getByRole('alert')).toHaveText(/No hay ninguna mesa/)
})

test('lets someone leave the table, and another player take over their cards', async ({ browser }) => {
  const { tv, phones, search } = await openTable(browser)
  const [ana, beto] = phones
  const leave = async (phone: Page) => {
    await button(phone, 'Salir de la mesa').click()
    await button(phone, 'Tocá de nuevo para salir').click()
    await expect(button(phone, 'Sentarme')).toBeVisible()
  }

  await leave(beto)
  await expect(button(tv, 'Falta un jugador')).toBeVisible()
  await button(beto, 'Sentarme').click()
  await startWithoutFlor(tv)
  await expect(beto.locator('.held')).toHaveCount(3)

  const cards = await cardsOf(beto)
  await leave(beto)
  await beto.reload()
  await expect(button(beto, 'Sentarme')).toBeVisible()
  await expect(tv.getByRole('region', { name: 'Beto', exact: true })).toContainText('sin conexión')
  await expect(ana.locator('.held')).toHaveCount(3)

  const carla = await sitDown(browser, `/${search}`, 'Carla')
  await expect(tv.getByRole('region', { name: 'Carla', exact: true })).toContainText('Carla')
  expect(await cardsOf(carla)).toEqual(cards)
})

test('plays 2v2 with partners facing each other and cards in a cross', async ({ browser }) => {
  const { tv, phones } = await openTable(browser, ['Ana', 'Beto', 'Carla', 'Diego'])
  // Ana trades places with Beto, so she plays with Diego.
  await button(phones[0], 'Beto').click()
  await expect(tv.locator('.invite li')).toHaveText(['Beto', 'Ana', 'Carla', 'Diego'])
  await startWithoutFlor(tv)
  await expect(tv.locator('.scores h2')).toHaveText(['Beto y Carla', 'Ana y Diego'])

  for (let played = 1; played <= 4; played++) {
    const turn = await Promise.any(
      phones.map(async (phone) => {
        await expect(phone.getByRole('heading')).toHaveText('Te toca')
        return phone
      }),
    )
    await playFirstCard(turn)
    await expect(tv.locator('.played .card')).toHaveCount(played)
  }

  const centerOf = async (name: string) => {
    const box = (await tv.getByRole('region', { name, exact: true }).locator('.throw').boundingBox())!
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  }
  const [south, east, north, west] = await Promise.all(['Beto', 'Ana', 'Carla', 'Diego'].map(centerOf))
  expect(north.y).toBeLessThan(east.y)
  expect(east.y).toBeLessThan(south.y)
  expect(west.x).toBeLessThan(north.x)
  expect(north.x).toBeLessThan(east.x)
})

test('plays against the machine from the TV, with one phone', async ({ browser }) => {
  const { tv, phones, search } = await openTable(browser)
  const [ana, beto] = phones
  await button(tv, 'Contra la máquina').click()
  await expect(tv.locator('.invite li')).toHaveText(['Ana', 'Tito'])
  // The machine's seat is taken, so the second phone has nowhere to sit.
  await expect(beto.getByRole('alert')).toHaveText('Esa mesa ya está completa.')

  await button(tv, 'Empezar').click()
  await expect(tv.locator('.scores h2')).toHaveText(['Ana', 'Tito'])
  await playHand(ana)
  await expect(ana.locator('.held')).toHaveCount(3, { timeout: 15_000 })

  const late = await (await browser.newContext(PHONE)).newPage()
  await late.goto(`/${search}`)
  await late.getByLabel('Tu nombre').fill('Carla')
  await button(late, 'Sentarme').click()
  await expect(late.getByRole('alert')).toHaveText('Esa mesa ya está completa.')
})
