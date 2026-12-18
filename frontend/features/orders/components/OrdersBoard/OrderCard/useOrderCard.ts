'use client'
import { type KeyboardEvent, type MouseEvent } from 'react'
import { useDraggable, type DraggableSyntheticListeners } from '@dnd-kit/core'
import { formatCurrency } from '@/shared/utils/formatters'
import { getPaymentState, PAYMENT_STATE_LABELS } from '@/shared/enums/statusEnums'
import type { RowInteractionHandlers } from '@/shared/hooks/useTableRowInteraction'
import { BOARD_CARD_PRODUCTS_LIMIT } from '../../../constants/board'
import { BOARD_LABELS } from '../../../constants/boardLabels'
import { ORDERS_LABELS } from '../../../constants/ordersLabels'
import { getDueInfo, type DueInfo } from '../../../utils/dueDate'
import type { OrderSummary, UrgencyLevel } from '../../../types'

export interface OrderCardProps {
  order: OrderSummary
  cardProps?: RowInteractionHandlers
  isDraggable?: boolean
  isOverlay?: boolean
}

export interface UseOrderCardReturn {
  setDragRef: (element: HTMLElement | null) => void
  dragListeners: DraggableSyntheticListeners
  isDragging: boolean
  urgency: UrgencyLevel
  urgencyLabel: string | null
  products: string[]
  hiddenProducts: number
  due: DueInfo | null
  duePrefix: string
  amount: string
  paymentLabel: string
  isPaid: boolean
  noteText: string | null
  actionsLabel: string
  onActionsClick: (event: MouseEvent<HTMLButtonElement>) => void
  onActionsKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void
}

const URGENCY_BADGES: Record<UrgencyLevel, string | null> = {
  normal:      null,
  urgent:      ORDERS_LABELS.URGENCY_URGENT,
  very_urgent: ORDERS_LABELS.URGENCY_VERY_URGENT,
}

export const useOrderCard = ({
  order,
  cardProps,
  isDraggable = false,
  isOverlay = false,
}: OrderCardProps): UseOrderCardReturn => {
  const { setNodeRef, listeners, isDragging } = useDraggable({
    // the floating copy needs its own id, or it would replace the source card's registration
    id: isOverlay ? `overlay-${order.id}` : order.id,
    data: { order },
    disabled: isOverlay || !isDraggable,
  })
  const isOpen = order.status !== 'completed' && order.status !== 'cancelled'

  return {
    setDragRef: setNodeRef,
    dragListeners: isDraggable ? listeners : undefined,
    isDragging,
    urgency: order.urgency,
    urgencyLabel: URGENCY_BADGES[order.urgency],
    products: order.items
      .slice(0, BOARD_CARD_PRODUCTS_LIMIT)
      .map((item) => `${item.quantity}× ${item.product_name}`),
    hiddenProducts: Math.max(0, order.items.length - BOARD_CARD_PRODUCTS_LIMIT),
    due: order.due_datetime ? getDueInfo(order.due_datetime, isOpen) : null,
    duePrefix: BOARD_LABELS.DUE_PREFIX,
    amount: formatCurrency(order.total_amount),
    paymentLabel: PAYMENT_STATE_LABELS[getPaymentState(order.is_paid, order.payment_method)],
    isPaid: order.is_paid,
    noteText: order.notes ? BOARD_LABELS.CARD_HAS_NOTE : null,
    actionsLabel: BOARD_LABELS.CARD_ACTIONS,
    onActionsClick: (event) => {
      event.stopPropagation()
      cardProps?.onContextMenu(event)
    },
    // keeps Enter/Space on the button from also opening the order
    onActionsKeyDown: (event) => event.stopPropagation(),
  }
}
