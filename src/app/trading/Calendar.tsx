'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Delta } from '@/system/kit/Delta'
import type { CalendarData, Report } from './performance'
import styles from './tracker.module.css'

const dayMs = 86400000
const pct = (value: number) => (value > 0 ? '+' : '') + value.toFixed(2) + '%'
const usd = (value: number) => (value > 0 ? '+' : value < 0 ? '−' : '') + '$' + Math.abs(value).toFixed(2)
const change = (value: number) => value === 0 ? pct(value) : <Delta value={value} text={pct(value)} />
const date = (day: number) => new Date(day * dayMs)
const format = (day: number, options: Intl.DateTimeFormatOptions) =>
  date(day).toLocaleDateString('en-GB', { ...options, timeZone: 'UTC' })

export default function Calendar({ data }: { data: CalendarData }) {
  const [report, setReport] = useState<Report | null>(null)
  const [login, setLogin] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [selected, select] = useState<number | null>(null)
  const current = report ?? data
  const { daily, observed, history, today } = current
  const [delayed, setDelayed] = useState(false)
  useEffect(() => {
    // Allow for a 13-hour interval when Stockholm leaves daylight saving time.
    const timeout = setTimeout(() => setDelayed(true), Math.max(0, observed * 1000 + 14 * 60 * 60 * 1000 - Date.now()))
    return () => clearTimeout(timeout)
  }, [observed])
  const latest = Math.floor(observed / 86400)
  const active = selected ?? latest
  const year = date(active).getUTCFullYear()
  const month = date(active).getUTCMonth()
  const first = Date.UTC(year, month, 1) / dayMs
  const next = Date.UTC(year, month + 1, 1) / dayMs
  const offset = (date(first).getUTCDay() + 6) % 7
  const stamp = new Date(observed * 1000).toISOString()
  const trades = report?.trades.filter((trade) => Math.floor(trade.time / 86400) === active)
  const dayLabel = format(active, { day: 'numeric', month: 'long', year: 'numeric' })
  const entry = daily.find(([day]) => day === active)
  const net = report?.daily.find(([day]) => day === active)?.[2]
  const fillDays = new Set(report?.trades.map(trade => Math.floor(trade.time / 86400)))

  async function unlock(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const password = String(new FormData(form).get('password')).trim()
    setBusy(true)
    setError('')
    try {
      const response = await fetch('/api/trading/view', {
        method: 'POST', cache: 'no-store', redirect: 'error', headers: { Authorization: 'Bearer ' + password },
      })
      if (!response.ok) {
        setError(response.status === 401 ? 'Incorrect viewer password.' : 'Trade history is temporarily unavailable.')
        return
      }
      setReport(await response.json())
      setDelayed(false)
      setLogin(false)
    } catch {
      setError('Could not load trades. Try again.')
    } finally {
      form.reset()
      setBusy(false)
    }
  }

  return (
    <>
      <section aria-label="Returns">
        <dl>
          <div><dt>Since launch</dt><dd>{change(history[history.length - 1][1])}</dd></div>
          <div><dt>{format(latest, { day: 'numeric', month: 'short' })} (UTC)</dt><dd>{change(today)}</dd></div>
        </dl>
        <div className={styles.row}>
          <p>Updated <time dateTime={stamp}>{stamp.slice(0, 16).replace('T', ' ')} UTC</time>{delayed && ' · Updates delayed'}</p>
          {report ? <button className={styles.action} onClick={() => { setReport(null); select(null) }}>Log out</button> :
            <button className={styles.action} disabled={busy} aria-expanded={login}
              onClick={() => { setLogin(!login); setError('') }}>{login ? 'Cancel' : 'Log in to view trades'}</button>}
        </div>
        {login && <form onSubmit={unlock} method="post" action="/api/trading/view">
          <label>Viewer password<input name="password" autoFocus type="password" autoComplete="current-password" required /></label>
          <button className={styles.action} disabled={busy}>{busy ? 'Checking…' : 'Log in'}</button>
          {error && <p role="alert">{error}</p>}
        </form>}
      </section>
      <section aria-label="Daily performance">
        <div className={styles.row}>
          <h2 aria-live="polite">{format(active, { month: 'long', year: 'numeric' })}</h2>
          <div className={styles.nav}>
            <button aria-label="Previous month" disabled={first <= daily[0][0]} onClick={() => select(first - 1)}>‹</button>
            <button aria-label="Next month" disabled={next > latest} onClick={() => select(next)}>›</button>
          </div>
        </div>
        <div className={styles.grid}>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(label => <span key={label}>{label}</span>)}
          {Array.from({ length: next - first }, (_, i) => {
            const day = first + i
            const point = daily.find(([d]) => day === d)
            const value = point?.[1]
            const amount = report?.daily.find(([d]) => d === day)?.[2]
            const tone = value === undefined ? 'empty' : value > 0 ? 'gain' : value < 0 ? 'loss' : 'flat'
            return (
              <button key={day} style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                data-tone={tone} aria-pressed={day === active} onClick={() => select(day)}
                aria-label={[date(day).toISOString().slice(0, 10), value === undefined ? 'No reading' : pct(value),
                  amount !== undefined && usd(amount), fillDays.has(day) && 'Trades recorded'].filter(Boolean).join(' ')}>
                <span>{i + 1}{fillDays.has(day) && ' •'}</span>
                {amount !== undefined && <small>{usd(amount)}</small>}
                {value !== undefined && <strong>{pct(value)}</strong>}
              </button>
            )
          })}
        </div>
        <div className={styles.legend}>
          <span data-tone="gain">Gain</span><span data-tone="loss">Loss</span><span data-tone="flat">Flat</span>{report && <span>• Trades</span>}<span>Blank days have no reading</span>
        </div>
      </section>
      <section aria-live="polite" aria-label="Selected day">
        <div className={styles.row}>
          <h2>{dayLabel}</h2>
          {entry && <span className={styles.result}>{net !== undefined && usd(net)} {pct(entry[1])}</span>}
        </div>
        {!entry && <p>No performance reading for this day.</p>}
        {trades && (trades.length ? <>
          <p>{trades.length} {trades.length === 1 ? 'fill' : 'fills'} · Times in UTC</p>
          <ul>{trades.map((trade, i) => (
            <li key={i}>
              <time dateTime={new Date(trade.time * 1000).toISOString()}>{new Date(trade.time * 1000).toISOString().slice(11, 19)}</time>
              <div><strong>{trade.title}</strong>
                <p>{trade.side === 'BUY' ? 'Bought' : 'Sold'} {trade.outcome} · {trade.shares} shares at {Number((trade.price * 100).toFixed(3))}¢</p>
              </div>
              <span>${(trade.price * trade.shares).toFixed(2)}</span>
            </li>
          ))}</ul>
        </> : <p>No fills recorded for this day.</p>)}
      </section>
    </>
  )
}
