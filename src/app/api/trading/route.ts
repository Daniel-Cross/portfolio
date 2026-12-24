import { timingSafeEqual } from 'node:crypto'
import { put } from '@vercel/blob'
import { revalidatePath } from 'next/cache'
import { parseReport, parseSnapshot } from '../../trading/performance'

export async function POST(request: Request) {
  const token = process.env.MAKER_PUBLISHER
  const expected = Buffer.from('Bearer ' + token)
  const auth = Buffer.from(request.headers.get('authorization') ?? '')
  if (!token || auth.length !== expected.length || !timingSafeEqual(auth, expected)) {
    return new Response(null, { status: 401 })
  }
  const input = await request.json().catch(() => null)
  const data = input?.daily || input?.trades ? parseReport(input) : parseSnapshot(input)
  if (!data || Date.now() / 1000 - data.observed > 660) return new Response(null, { status: 400 })
  await put('performance.json', JSON.stringify(data), {
    access: 'private', allowOverwrite: true, addRandomSuffix: false, contentType: 'application/json',
  })
  revalidatePath('/trading')
  return new Response(null, { status: 204 })
}
