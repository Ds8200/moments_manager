'use client'
import { useAtom } from 'jotai'
import { ordersViewAtom } from '../../store/ordersAtoms'
import { ORDERS_VIEW, type OrdersView } from '../../enums/ordersView'
import { BOARD_LABELS } from '../../constants/boardLabels'

export interface ViewOption {
  value: OrdersView
  label: string
  isActive: boolean
  onSelect: () => void
}

export interface UseOrdersViewToggleReturn {
  groupLabel: string
  options: ViewOption[]
}

export const useOrdersViewToggle = (): UseOrdersViewToggleReturn => {
  const [view, setView] = useAtom(ordersViewAtom)

  const toOption = (value: OrdersView, label: string): ViewOption => ({
    value,
    label,
    isActive: view === value,
    onSelect: () => setView(value),
  })

  return {
    groupLabel: BOARD_LABELS.VIEW_GROUP,
    options: [
      toOption(ORDERS_VIEW.BOARD, BOARD_LABELS.VIEW_BOARD),
      toOption(ORDERS_VIEW.TABLE, BOARD_LABELS.VIEW_TABLE),
    ],
  }
}
