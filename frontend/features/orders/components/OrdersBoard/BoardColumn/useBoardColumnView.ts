'use client'
import { useDroppable } from '@dnd-kit/core'
import { useBoardColumn } from '../../../queries/useBoardColumn'
import { STATUS_LABELS, type OrderStatus } from '@/shared/enums/statusEnums'
import { BOARD_LABELS } from '../../../constants/boardLabels'
import { ORDERS_LABELS } from '../../../constants/ordersLabels'
import type { RowInteractionHandlers } from '@/shared/hooks/useTableRowInteraction'
import type { OrderSummary } from '../../../types'

export interface BoardColumnProps {
  status: OrderStatus
  isDraggable: boolean
  getCardProps: (order: OrderSummary) => RowInteractionHandlers
}

export interface UseBoardColumnViewReturn {
  setDropRef: (element: HTMLElement | null) => void
  isOver: boolean
  title: string
  total: number | undefined
  orders: OrderSummary[]
  isPending: boolean
  isError: boolean
  isEmpty: boolean
  hasMore: boolean
  isLoadingMore: boolean
  loadMore: () => void
  emptyText: string
  errorText: string
  loadMoreText: string
}

export const useBoardColumnView = ({ status }: BoardColumnProps): UseBoardColumnViewReturn => {
  const { data, isPending, isError, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useBoardColumn(status)
  const { setNodeRef, isOver } = useDroppable({ id: status })
  const orders = data?.pages.flatMap((page) => page.items) ?? []

  return {
    setDropRef: setNodeRef,
    isOver,
    title: STATUS_LABELS[status],
    total: data?.pages[0]?.total,
    orders,
    isPending,
    isError,
    isEmpty: !isPending && !isError && orders.length === 0,
    hasMore: hasNextPage,
    isLoadingMore: isFetchingNextPage,
    loadMore: () => { void fetchNextPage() },
    emptyText: BOARD_LABELS.COLUMN_EMPTY,
    errorText: ORDERS_LABELS.ERROR,
    loadMoreText: BOARD_LABELS.LOAD_MORE,
  }
}
