export type Snapshot = { observed: number; today: number; history: [number, number][] }

function percentage(n: unknown): n is number {
  return typeof n === 'number' && n >= -100 && n <= 100000
}

export function parseSnapshot(input: unknown): Snapshot | null {
  if (!input || typeof input !== 'object') return null
  const { observed, today, history } = input as Snapshot
  if (!Number.isSafeInteger(observed) || observed <= 0 || observed > Date.now() / 1000 + 60 ||
      !percentage(today) || !Array.isArray(history) || !history.length || history.length > 90) return null
  let last = -1
  for (const point of history) {
    if (!Array.isArray(point) || point.length !== 2 || !Number.isSafeInteger(point[0]) ||
        point[0] <= last || !percentage(point[1])) return null
    last = point[0]
  }
  return last === Math.floor(observed / 86400) ? { observed, today, history } : null
}
