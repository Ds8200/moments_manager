import { describe, it, expect } from 'vitest'
import { getDueInfo } from '../utils/dueDate'
import { moveBoardOrder, findBoardOrder, type BoardData } from '../queries/moveBoardOrder'
import { BOARD_LABELS } from '../constants/boardLabels'
import type { OrderSummary } from '../types'

const NOW = new Date(2026, 11, 18, 15, 0)
const at = (day: number): string => new Date(2026, 11, day, 9, 0).toISOString()

const order = { id: 'a', status: 'new' } as OrderSummary
const column = (items: OrderSummary[]): BoardData => ({
  pageParams: [1],
  pages: [{ items, total: items.length, page: 1, page_size: 20, pages: 1 }],
})

describe('getDueInfo', () => {
  it('uses calendar-day wording for today and tomorrow', () => {
    expect(getDueInfo(at(18), true, NOW).label).toBe(BOARD_LABELS.DUE_TODAY)
    expect(getDueInfo(at(19), true, NOW).label).toBe(BOARD_LABELS.DUE_TOMORROW)
  })

  it('names the weekday within a week and shows the date after it', () => {
    expect(getDueInfo(at(21), true, NOW).label).toContain('יום')
    expect(getDueInfo(at(30), true, NOW).label).toBe('30.12')
  })

  it('flags a past date only for an open order', () => {
    expect(getDueInfo(at(16), true, NOW).isOverdue).toBe(true)
    expect(getDueInfo(at(16), false, NOW)).toEqual({ label: '16.12', isOverdue: false })
  })
})

describe('moveBoardOrder', () => {
  it('removes the order from its old column and adds it to the target', () => {
    const from = moveBoardOrder(column([order]), 'new', order, 'ready')
    const to = moveBoardOrder(column([]), 'ready', order, 'ready')

    expect(from.pages[0]).toMatchObject({ items: [], total: 0 })
    expect(to.pages[0].total).toBe(1)
    expect(to.pages[0].items[0].status).toBe('ready')
  })

  it('leaves unrelated columns untouched', () => {
    const data = column([])
    expect(moveBoardOrder(data, 'printing', order, 'ready')).toBe(data)
  })

  it('finds an order across columns, skipping ones that have not loaded', () => {
    expect(findBoardOrder([undefined, column([order])], 'a')).toEqual(order)
    expect(findBoardOrder([column([])], 'a')).toBeUndefined()
  })
})
