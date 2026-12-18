'use client'
import { useAtomValue, useSetAtom } from 'jotai'
import { isOrderFormOpenAtom, ordersViewAtom } from '../../store/ordersAtoms'
import { ORDERS_VIEW } from '../../enums/ordersView'

export interface UseOrdersPageReturn {
  onAdd: () => void
  isBoard: boolean
}

export const useOrdersPage = (): UseOrdersPageReturn => {
  const setFormOpen = useSetAtom(isOrderFormOpenAtom)

  const view = useAtomValue(ordersViewAtom)

  return {
    isBoard: view === ORDERS_VIEW.BOARD,
    onAdd: () => setFormOpen(true),
  }
}
