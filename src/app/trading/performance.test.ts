import { expect, it } from 'vitest'
import { parseSnapshot } from './performance'

const snapshot = { observed: 172800, today: -1, history: [[1, 0], [2, -1]] }

it('only exposes the return series and timestamps', () => {
  expect(parseSnapshot({ ...snapshot, wallet: 'private', balance: 42 })).toEqual(snapshot)
})

it('rejects malformed and out of order observations', () => {
  for (const history of [[], [[2, 3, 4]], [[2, 'secret']], [[2, -101]], [[1, 0]], [[2, 2], [2, 1]]]) {
    expect(parseSnapshot({ ...snapshot, history })).toBeNull()
  }
})
