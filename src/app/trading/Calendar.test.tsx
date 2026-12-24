import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { publicCalendar, parseReport } from './performance'
import Calendar from './Calendar'

const report = {
  observed: 31 * 86400 + 20, today: -1, history: [[30, 2], [31, .98]],
  daily: [[30, 2, 4], [31, -1, -2.04]],
  trades: [{ time: 31 * 86400, title: 'Secret market', outcome: 'Yes', price: .24, shares: 5, side: 'BUY' }],
}

it('excludes trade details and money from the data sent to the public calendar', () => {
  const data = publicCalendar(report)!
  expect(data).toEqual({ observed: report.observed, today: -1, history: report.history, daily: [[30, 2], [31, -1]] })
  expect(parseReport({ ...report, trades: [{ ...report.trades[0], price: -1 }] })).toBeNull()
})

it('navigates across months and clears all private values when logging out', async () => {
  const mock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(Response.json(report))
  try {
    render(<Calendar data={publicCalendar(report)!} />)
    expect(screen.getByRole('button', { name: '1970-02-01 -1.00%' })).toHaveAttribute('data-tone', 'loss')
    expect(screen.queryByText('Secret market')).toBeNull()
    fireEvent.click(screen.getByText('Log in to view trades'))
    fireEvent.change(screen.getByLabelText('Viewer password'), {target:{value:'test'}})
    fireEvent.click(screen.getByText('Log in'))
    expect(await screen.findByText('Secret market')).toBeInTheDocument()
    expect(screen.getByText('−$2.04')).toBeInTheDocument()
    expect(screen.getByText('$1.20')).toBeInTheDocument()
    fireEvent.click(screen.getByLabelText('Previous month'))
    expect(screen.getByText('+$4.00')).toBeInTheDocument()
    expect(screen.queryByText('Secret market')).toBeNull()
    fireEvent.click(screen.getByText('Log out'))
    expect(screen.queryByText('+$4.00')).toBeNull()
    expect(screen.queryByText('Secret market')).toBeNull()
  } finally {
    mock.mockRestore()
  }
})
