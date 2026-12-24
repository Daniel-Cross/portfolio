import { createHash, timingSafeEqual } from 'node:crypto'
import { parseReport } from '../../../trading/performance'
import { readPerformance } from '../../../trading/read'

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }

export async function POST(request: Request) {
  const expected = process.env.TRADING_VIEWER_HASH
  const auth = request.headers.get('authorization')
  if (!expected || !/^[a-f0-9]{64}$/.test(expected) || !auth?.startsWith('Bearer ') ||
      !timingSafeEqual(createHash('sha256').update(auth.slice(7)).digest(), Buffer.from(expected, 'hex'))) {
    return new Response(null, { status: 401, headers })
  }
  const data = parseReport(await readPerformance().catch(() => null))
  if (!data) return new Response(null, { status: 503, headers })
  return Response.json(data, { headers })
}
