import Link from 'next/link'
import { publicCalendar } from './performance'
import { readPerformance } from './read'
import Calendar from './Calendar'
import styles from './tracker.module.css'

export const revalidate = 43200
export const metadata = {
  title: 'Trading performance | Daniel Cross',
  description: 'Percentage returns for a live Polymarket market-making experiment.',
  alternates: { canonical: '/trading' },
  openGraph: { title: 'Trading performance', url: '/trading' },
  twitter: { card: 'summary', title: 'Trading performance' },
}

export default async function Trading() {
  const data = await readPerformance().then(publicCalendar).catch(() => undefined)
  return (
    <main className={styles.tracker}>
      <header><Link href="/">← Daniel Cross</Link><span>Polymarket / Live account</span></header>
      <h1>Trading performance</h1>
      {data ? <Calendar data={data} /> : <p role="status">{data === null ? 'Waiting for the first live account update.' : 'Performance data is temporarily unavailable.'}</p>}
      <footer>
        <h2>How returns are calculated</h2>
        <p>Each day compares the latest equity reading with the previous UTC day’s closing reading. On launch or after a gap, the first reading sets the baseline.</p>
        <p>Open positions use the lower of cost and current market value. Deposits and withdrawals affect returns. The tracker updates at midnight and noon Stockholm time. Paper trades are excluded.</p>
      </footer>
    </main>
  )
}
