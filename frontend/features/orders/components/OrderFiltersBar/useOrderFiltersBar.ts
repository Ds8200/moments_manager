'use client'
import { useAtom, useAtomValue } from 'jotai'
import { useCallback } from 'react'
import { orderFiltersAtom, ordersViewAtom } from '../../store/ordersAtoms'
import { ORDERS_VIEW } from '../../enums/ordersView'
import { STATUS_ORDER, STATUS_LABELS, PAYMENT_STATE_ORDER, PAYMENT_STATE_LABELS } from '@/shared/enums/statusEnums'
import type { OrderStatus, PaymentState } from '@/shared/enums/statusEnums'
import { ORDERS_LABELS } from '../../constants/ordersLabels'
import type { OrderFilters, OrderSortField } from '../../types'
import type { FiltersBarSelectConfig } from '@/shared/components/FiltersBar/useFiltersBar'

export interface UseOrderFiltersBarReturn {
  filters: OrderFilters
  statusSelect: FiltersBarSelectConfig
  paymentSelect: FiltersBarSelectConfig
  sortSelect: FiltersBarSelectConfig
  visibleSelects: FiltersBarSelectConfig[]
  onSearchChange: (value: string) => void
  onDateFromChange: (value: string) => void
  onDateToChange: (value: string) => void
}

export const useOrderFiltersBar = (): UseOrderFiltersBarReturn => {
  const [filters, setFilters] = useAtom(orderFiltersAtom)

  const view = useAtomValue(ordersViewAtom)

  const patch = useCallback(
    (p: Partial<OrderFilters>) => setFilters((prev) => ({ ...prev, ...p, page: 1 })),
    [setFilters],
  )

  // cast: FiltersBar uses string for generic compatibility
  const statusSelect: FiltersBarSelectConfig = {
    value: filters.status,
    options: [
      { value: '', label: ORDERS_LABELS.ALL_STATUSES },
      ...STATUS_ORDER.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
    ],
    onChange: (v: string) => patch({ status: v as OrderStatus | '' }),
  }

  // cast: FiltersBar uses string for generic compatibility
  const paymentSelect: FiltersBarSelectConfig = {
    value: filters.payment_state,
    options: [
      { value: '', label: ORDERS_LABELS.ALL_PAYMENT },
      ...PAYMENT_STATE_ORDER.map((s) => ({ value: s, label: PAYMENT_STATE_LABELS[s] })),
    ],
    onChange: (v: string) => patch({ payment_state: v as '' | PaymentState }),
  }

  const sortSelect: FiltersBarSelectConfig = {
    value: filters.sort_by,
    options: [
      { value: 'created_at',    label: ORDERS_LABELS.SORT_CREATED_AT },
      { value: 'customer_name', label: ORDERS_LABELS.SORT_CUSTOMER_NAME },
      { value: 'due_datetime',  label: ORDERS_LABELS.SORT_DUE_DATETIME },
      { value: 'urgency',       label: ORDERS_LABELS.SORT_URGENCY },
    ],
    onChange: (v: string) => patch({ sort_by: v as OrderSortField }),
  }

  return {
    filters,
    statusSelect,
    paymentSelect,
    sortSelect,
    // the board's columns are the statuses and its order is fixed, so only payment applies
    visibleSelects: view === ORDERS_VIEW.BOARD
      ? [paymentSelect]
      : [statusSelect, paymentSelect, sortSelect],
    onSearchChange:   (v) => patch({ search: v }),
    onDateFromChange: (v) => patch({ date_from: v }),
    onDateToChange:   (v) => patch({ date_to: v }),
  }
}
