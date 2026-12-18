'use client'
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import { ordersApi } from '../api'
import { useNotify } from '@/shared/hooks/useNotify'
import { ORDERS_LABELS } from '../constants/ordersLabels'
import { orderFiltersAtom } from '../store/ordersAtoms'
import { BOARD_LABELS } from '../constants/boardLabels'
import { BOARD_QUERY_KEY } from '../constants/board'
import { findBoardOrder, moveBoardOrder, type BoardData } from './moveBoardOrder'
import type { OrderStatus } from '@/shared/enums/statusEnums'
import type {
  Order,
  OrdersResponse,
  UpdatePaymentPayload,
  UpdateStatusPayload,
  UpdateUrgencyPayload,
} from '../types'

export const useOrders = (): UseQueryResult<OrdersResponse> => {
  const filters = useAtomValue(orderFiltersAtom)
  return useQuery({
    queryKey: ['orders', filters],
    queryFn: () => ordersApi.list(filters),
  })
}

export const useUpdateOrderStatus = (): UseMutationResult<
  Order,
  Error,
  { id: string; payload: UpdateStatusPayload }
> => {
  const queryClient = useQueryClient()
  const notify = useNotify()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateStatusPayload }) =>
      ordersApi.updateStatus(id, payload),
    onMutate: async ({ id, payload }) => {
      await queryClient.cancelQueries({ queryKey: BOARD_QUERY_KEY })
      const snapshot = queryClient.getQueriesData<BoardData>({ queryKey: BOARD_QUERY_KEY })
      const order = findBoardOrder(snapshot.map(([, data]) => data), id)
      if (order) {
        snapshot.forEach(([key, data]) => {
          if (!data) return
          // cast: the third key part is always the column status (see useBoardColumn)
          const column = key[2] as OrderStatus
          queryClient.setQueryData(key, moveBoardOrder(data, column, order, payload.status))
        })
      }
      return { snapshot }
    },
    onError: (_error, _variables, context) => {
      context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data))
      queryClient.invalidateQueries({ queryKey: BOARD_QUERY_KEY })
      notify.error(BOARD_LABELS.UPDATE_FAILED)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order'] })
      queryClient.invalidateQueries({ queryKey: ['home'] })
      notify.success(ORDERS_LABELS.UPDATED_SUCCESS)
    },
  })
}

export const useUpdateOrderPayment = (): UseMutationResult<
  Order,
  Error,
  { id: string; payload: UpdatePaymentPayload }
> => {
  const queryClient = useQueryClient()
  const notify = useNotify()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdatePaymentPayload }) =>
      ordersApi.updatePayment(id, payload),
    onError: () => notify.error(BOARD_LABELS.UPDATE_FAILED),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order'] })
      queryClient.invalidateQueries({ queryKey: ['home'] })
      notify.success(ORDERS_LABELS.UPDATED_SUCCESS)
    },
  })
}

export const useUpdateOrderUrgency = (): UseMutationResult<
  Order,
  Error,
  { id: string; payload: UpdateUrgencyPayload }
> => {
  const queryClient = useQueryClient()
  const notify = useNotify()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateUrgencyPayload }) =>
      ordersApi.updateUrgency(id, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['order'] })
      notify.success(ORDERS_LABELS.UPDATED_SUCCESS)
    },
  })
}

export const useDeleteOrder = (): UseMutationResult<void, Error, string> => {
  const queryClient = useQueryClient()
  const notify = useNotify()
  return useMutation({
    mutationFn: (id: string) => ordersApi.delete(id),
    onError: () => notify.error(BOARD_LABELS.UPDATE_FAILED),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] })
      queryClient.invalidateQueries({ queryKey: ['home'] })
      notify.success(ORDERS_LABELS.DELETED_SUCCESS)
    },
  })
}
