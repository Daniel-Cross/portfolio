import { get } from '@vercel/blob'

export async function readPerformance(): Promise<unknown> {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return null
  const blob = await get('performance.json', { access: 'private', useCache: false })
  return blob ? new Response(blob.stream).json() : null
}
