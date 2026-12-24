import { createHash } from 'node:crypto'
import { afterEach, expect, it, vi } from 'vitest'
import { readPerformance } from '../../../trading/read'
import { POST } from './route'

vi.mock('../../../trading/read', () => ({ readPerformance: vi.fn() }))
afterEach(() => { vi.unstubAllEnvs() })

it('checks authentication before touching private storage and disables caching', async () => {
  vi.stubEnv('TRADING_VIEWER_HASH', createHash('sha256').update('test').digest('hex'))
  const request = (key: string) => new Request('https://localhost/api/trading/view', {
    method: 'POST', headers: { Authorization: 'Bearer ' + key },
  })
  expect((await POST(request('wrong'))).status).toEqual(401)
  expect(readPerformance).not.toHaveBeenCalled()
  vi.mocked(readPerformance).mockResolvedValue({ observed: 86400, today: 0, history: [[1, 0]], daily: [[1,0,0]], trades: [] })
  const response = await POST(request('test'))
  expect(response.status).toBe(200)
  expect(response.headers.get('cache-control')).toContain('no-store')
  vi.stubEnv('TRADING_VIEWER_HASH', '')
  expect((await POST(request('test'))).status).toBe(401)
})
