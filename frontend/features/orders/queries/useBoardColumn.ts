'use client'
import {
  useInfiniteQuery,
  type InfiniteData,
  type UseInfiniteQueryResult,
} from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { ordersApi } from '../api'
import { orderFiltersAtom } from '../store/ordersAtoms'
import { BOARD_PAGE_SIZE, BOARD_QUERY_KEY } from '../constants/board'
import type { OrdersResponse } from '../types'
import type { OrderStatus } from '@/shared/enums/statusEnums'

export const useBoardColumn = (
  status: OrderStatus,
): UseInfiniteQueryResult<InfiniteData<OrdersResponse>> => {
  const { search, payment_state, date_from, date_to } = useAtomValue(orderFiltersAtom)
  const filters = { search, payment_state, date_from, date_to }

  return useInfiniteQuery({
    queryKey: [...BOARD_QUERY_KEY, status, filters],
    queryFn: ({ pageParam }) =>
      ordersApi.list({
        ...filters,
        status,
        // finished work reads best newest-first; open work by what has to be done next
        sort_by: status === 'completed' ? 'created_at' : 'urgency',
        page: pageParam,
        page_size: BOARD_PAGE_SIZE,
      }),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  })
}
