import type { InfiniteData } from '@tanstack/react-query'
import type { OrdersResponse, OrderSummary } from '../types'
import type { OrderStatus } from '@/shared/enums/statusEnums'

export type BoardData = InfiniteData<OrdersResponse>

export const findBoardOrder = (
  columns: Array<BoardData | undefined>,
  id: string,
): OrderSummary | undefined =>
  columns
    .flatMap((data) => data?.pages ?? [])
    .flatMap((page) => page.items)
    .find((order) => order.id === id)

// Returns the column's cached data after `order` moved to `target`, for the optimistic update.
export const moveBoardOrder = (
  data: BoardData,
  columnStatus: OrderStatus,
  order: OrderSummary,
  target: OrderStatus,
): BoardData => {
  const had = findBoardOrder([data], order.id) !== undefined
  const isTarget = columnStatus === target
  if (had === isTarget) return data

  const delta = isTarget ? 1 : -1
  return {
    ...data,
    pages: data.pages.map((page, index) => {
      const rest = page.items.filter((item) => item.id !== order.id)
      const items = isTarget && index === 0 ? [{ ...order, status: target }, ...rest] : rest
      return { ...page, items, total: page.total + delta }
    }),
  }
}
