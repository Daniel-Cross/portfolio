import { Delta } from '@/system/kit/Delta'
import Link from 'next/link'
import { get } from '@vercel/blob'
import { parseSnapshot } from './performance'
import styles from './tracker.module.css'

export const revalidate = 1800
export const metadata = {
  title: 'Trading performance | Daniel Cross',
  description: 'Percentage returns for a live Polymarket market-making experiment.',
  alternates: { canonical: '/trading' },
  openGraph: { title: 'Trading performance', url: '/trading' },
  twitter: { card: 'summary', title: 'Trading performance' },
}

const pct = (n: number) => (n > 0 ? '+' : '') + n.toFixed(2) + '%'
const change = (n: number) => n === 0 ? pct(n) : <Delta value={n} text={pct(n)} />
const date = (day: number) => new Date(day * 86400000).toISOString().slice(0, 10)

async function readSnapshot() {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  const blob = await get('performance.json', { access: 'private', useCache: false })
  if (!blob) return null
  const data = parseSnapshot(await new Response(blob.stream).json())
  if (!data) throw new Error('Invalid snapshot')
  return { ...data, stale: Date.now() - data.observed * 1000 > 7200000 }
}

export default async function Trading() {
  const data = await readSnapshot().catch(() => undefined)
  const history = data?.history ?? []
  const last = history.at(-1)
  const scale = Math.max(.01, ...history.map(([, value]) => Math.abs(value)))
  const stamp = data && new Date(data.observed * 1000).toISOString()
  return (
    <main className={styles.tracker}>
      <header><Link href="/">← Daniel Cross</Link><span>Polymarket / Live account</span></header>
      <h1>Trading performance</h1>
      <p>Automated market making across sports prediction markets.</p>
      <section aria-label="Returns">
        <dl>
          <div><dt>Since launch</dt><dd>{last ? change(last[1]) : '–'}</dd></div>
          <div><dt>Today (UTC)</dt><dd>{data ? change(data.today) : '–'}</dd></div>
        </dl>
        {stamp && <p>Last update <time dateTime={stamp}>{stamp.slice(0, 16).replace('T', ' ')} UTC</time>
          {data.stale && ' · Updates delayed'}</p>}
        {!data && <p role="status">{data === null ? 'Waiting for the first live account update.' : 'Performance data is temporarily unavailable.'}</p>}
      </section>
      {last && <section aria-label="Daily observations">
        <h2>Return since launch</h2>
        <table>
          <thead><tr><th>Date (UTC)</th><th aria-label="Relative return">0%</th><th>Return</th></tr></thead>
          <tbody>{history.slice().reverse().map(([day, value]) =>
            <tr key={day}>
              <td>{date(day)}</td>
              <td><div aria-hidden="true"><i style={{width: Math.abs(value) / scale * 50 + '%', [value < 0 ? 'right' : 'left']: '50%', background: value < 0 ? 'var(--hot)' : 'var(--ink)'}} /></div></td>
              <td>{pct(value)}</td>
            </tr>)}</tbody>
        </table>
      </section>}
      <footer>
        <h2>How returns are calculated</h2>
        <p>Returns compare account equity with its starting value. Open positions use the lower of cost and current market value. Deposits and withdrawals affect returns.</p>
        <p>Updates run hourly. Each day shows its latest reading. Paper trades are excluded.</p>
      </footer>
    </main>
  )
}
