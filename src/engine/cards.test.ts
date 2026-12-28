import { describe, expect, it } from 'vitest'
import { envidoValue, florValue, hasFlor, trickStrength } from './cards'
import { card, cards } from './testing'

const beats = (a: string, b: string, muestra: string | null = null) =>
  trickStrength(card(a), muestra ? card(muestra) : null) > trickStrength(card(b), muestra ? card(muestra) : null)

describe('trick strength', () => {
  it('orders the Argentinian cards', () => {
    const order = ['1e', '1b', '7e', '7o', '3c', '2c', '1c', '12c', '11c', '10c', '7c', '6c', '5c', '4c']
    order.slice(1).forEach((weaker, i) => expect(beats(order[i], weaker), `${order[i]} > ${weaker}`).toBe(true))
  })

  it('puts the piezas on top in Uruguay', () => {
    const order = ['2c', '4c', '5c', '11c', '10c', '1e']
    order.slice(1).forEach((weaker, i) => expect(beats(order[i], weaker, '6c')).toBe(true))
    expect(beats('3o', '2o', '6c')).toBe(true)
  })

  it('lets the 12 of the muestra stand in for a pieza that is the muestra', () => {
    expect(beats('12c', '5c', '4c')).toBe(true)
    expect(beats('2c', '12c', '4c')).toBe(true)
    expect(beats('1e', '12c', '6c')).toBe(true)
  })
})

describe('envido and flor', () => {
  it.each([
    ['7e 6e 1b', null, 33],
    ['12e 11e 4b', null, 20],
    ['12e 11b 4o', null, 4],
    ['7e 6e 5e', null, 33],
    ['2c 7e 6b', '3c', 37],
    ['12c 7e 6b', '2c', 37],
    ['12c 7e 6b', '3c', 7],
  ])('%s with muestra %s is worth %i envido', (hand, muestra, value) => {
    expect(envidoValue(cards(hand), muestra ? card(muestra) : null)).toBe(value)
  })

  it.each([
    ['7e 6e 5e', null, 38],
    ['2c 4c 5c', '3c', 47],
    ['11c 10c 7e', '3c', 41],
    ['5c 7e 6e', '3c', 41],
  ])('%s with muestra %s is a flor worth %i', (hand, muestra, value) => {
    const muestraCard = muestra ? card(muestra) : null
    expect(hasFlor(cards(hand), muestraCard)).toBe(true)
    expect(florValue(cards(hand), muestraCard)).toBe(value)
  })

  it('needs more than one pieza and two suits', () => {
    expect(hasFlor(cards('2c 7e 6b'), card('3c'))).toBe(false)
    expect(hasFlor(cards('2c 3c 6b'), card('7c'))).toBe(false)
  })
})
