'use client'
import { useRouter } from 'next/navigation'
import { useDeleteOrder, useUpdateOrderPayment, useUpdateOrderStatus } from '../../queries/useOrders'
import { useConfirm } from '@/shared/hooks/useConfirm'
import {
  useTableRowInteraction,
  type RowInteractionHandlers,
} from '@/shared/hooks/useTableRowInteraction'
import { STATUS_LABELS, STATUS_ORDER, type OrderStatus } from '@/shared/enums/statusEnums'
import { ORDER_DETAIL_ROUTE } from '@/shared/constants/routes'
import { UI_SYMBOLS } from '@/shared/constants/uiSymbols'
import { ORDERS_LABELS } from '../../constants/ordersLabels'
import { BOARD_LABELS } from '../../constants/boardLabels'
import type { DropdownMenuItem, DropdownMenuState } from '@/shared/components/DropdownMenu/useDropdownMenu'
import type { OrderSummary } from '../../types'

export interface UseBoardActionsReturn {
  menuState: DropdownMenuState
  closeMenu: () => void
  getCardProps: (order: OrderSummary) => RowInteractionHandlers
  moveOrder: (id: string, status: OrderStatus) => void
}

export const useBoardActions = (): UseBoardActionsReturn => {
  const router = useRouter()
  const updateStatus = useUpdateOrderStatus()
  const updatePayment = useUpdateOrderPayment()
  const deleteOrder = useDeleteOrder()
  const confirm = useConfirm()
  const { menuState, closeMenu, getRowProps } = useTableRowInteraction()

  const moveOrder = (id: string, status: OrderStatus): void => {
    updateStatus.mutate({ id, payload: { status } })
  }

  const paymentItems = (order: OrderSummary): DropdownMenuItem[] => {
    const { id } = order
    if (order.is_paid) {
      return [{
        label: BOARD_LABELS.MARK_UNPAID,
        onClick: () => updatePayment.mutate({ id, payload: { is_paid: false, payment_method: null } }),
      }]
    }
    return [
      {
        label: BOARD_LABELS.MARK_PAID_CASH,
        onClick: () => updatePayment.mutate({ id, payload: { is_paid: true, payment_method: 'cash' } }),
      },
      {
        label: BOARD_LABELS.MARK_PAID_TRANSFER,
        onClick: () => updatePayment.mutate({ id, payload: { is_paid: true, payment_method: 'transfer' } }),
      },
    ]
  }

  const menuItems = (order: OrderSummary): DropdownMenuItem[] => [
    ...STATUS_ORDER.filter((status) => status !== order.status).map((status) => ({
      label: `${BOARD_LABELS.MOVE_TO} ${STATUS_LABELS[status]}`,
      onClick: () => moveOrder(order.id, status),
    })),
    ...paymentItems(order),
    {
      label: BOARD_LABELS.CANCEL_ORDER,
      variant: 'danger',
      onClick: () => confirm({
        message: BOARD_LABELS.CONFIRM_CANCEL,
        isDangerous: true,
        onConfirm: () => moveOrder(order.id, 'cancelled'),
      }),
    },
    {
      label: ORDERS_LABELS.TABLE_DELETE_TITLE,
      icon: UI_SYMBOLS.DELETE,
      variant: 'danger',
      onClick: () => confirm({
        message: ORDERS_LABELS.CONFIRM_DELETE,
        isDangerous: true,
        onConfirm: () => deleteOrder.mutate(order.id),
      }),
    },
  ]

  return {
    menuState,
    closeMenu,
    moveOrder,
    getCardProps: (order) => getRowProps({
      onActivate: () => router.push(ORDER_DETAIL_ROUTE(order.id)),
      menuTitle: `#${order.order_number}`,
      items: menuItems(order),
    }),
  }
}
