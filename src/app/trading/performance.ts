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

export type Fill = { time: number; title: string; side: 'BUY' | 'SELL'; outcome: string; price: number; shares: number }
export type Report = Snapshot & { daily: [number, number, number][]; trades: Fill[] }
export type CalendarData = Snapshot & { daily: [number, number][] }

export function parseReport(input: unknown): Report | null {
  const data = parseSnapshot(input)
  if (!data) return null
  const { daily, trades } = input as Report
  if (!Array.isArray(daily) || !daily.length || daily.length > 90 || !Array.isArray(trades)) return null
  let last = -1
  for (const row of daily) {
    if (!Array.isArray(row) || row.length !== 3 || !Number.isSafeInteger(row[0]) ||
        row[0] <= last || !percentage(row[1]) || !Number.isFinite(row[2])) return null
    last = row[0]
  }
  if (last !== Math.floor(data.observed / 86400) || daily.at(-1)?.[1] !== data.today) return null
  const fills: Fill[] = []
  for (const fill of trades) {
    if (!fill || !Number.isSafeInteger(fill.time) || fill.time > data.observed || fill.time < daily[0][0] * 86400 ||
        typeof fill.title !== 'string' || typeof fill.outcome !== 'string' ||
        (fill.side !== 'BUY' && fill.side !== 'SELL') || !Number.isFinite(fill.price) ||
        fill.price < 0 || fill.price > 1 || !Number.isFinite(fill.shares) || fill.shares <= 0) return null
    const { time, title, side, outcome, price, shares } = fill
    fills.push({ time, title, side, outcome, price, shares })
  }
  return { ...data, daily, trades: fills.sort((a, b) => b.time - a.time) }
}

export function publicCalendar(input: unknown): CalendarData | null {
  const data = parseSnapshot(input)
  if (!data) return null
  const report = parseReport(input)
  return {
    ...data,
    daily: report ? report.daily.map(([day, pct]) => [day, pct]) : [[Math.floor(data.observed / 86400), data.today]],
  }
}
