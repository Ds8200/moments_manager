'use client'
import { useState } from 'react'
import {
  MouseSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
  type SensorDescriptor,
  type SensorOptions,
} from '@dnd-kit/core'
import { useBoardActions, type UseBoardActionsReturn } from './useBoardActions'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { STATUS_ORDER, type OrderStatus } from '@/shared/enums/statusEnums'
import { BOARD_DRAG_DISTANCE_PX, BOARD_NARROW_QUERY } from '../../constants/board'
import { BOARD_LABELS } from '../../constants/boardLabels'
import type { OrderSummary } from '../../types'

export interface UseOrdersBoardReturn extends UseBoardActionsReturn {
  statuses: OrderStatus[]
  visibleStatuses: OrderStatus[]
  activeStatus: OrderStatus
  selectStatus: (status: OrderStatus) => void
  isNarrow: boolean
  tabsLabel: string
  sensors: SensorDescriptor<SensorOptions>[]
  draggedOrder: OrderSummary | null
  onDragStart: (event: DragStartEvent) => void
  onDragEnd: (event: DragEndEvent) => void
  onDragCancel: () => void
}

export const useOrdersBoard = (): UseOrdersBoardReturn => {
  const actions = useBoardActions()
  const isNarrow = useMediaQuery(BOARD_NARROW_QUERY)
  const [activeStatus, selectStatus] = useState<OrderStatus>('new')
  const [draggedOrder, setDraggedOrder] = useState<OrderSummary | null>(null)
  // mouse only: on touch screens a drag would fight with scrolling, so the card menu moves orders
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: BOARD_DRAG_DISTANCE_PX } }),
  )

  return {
    ...actions,
    statuses: STATUS_ORDER,
    visibleStatuses: isNarrow ? [activeStatus] : STATUS_ORDER,
    activeStatus,
    selectStatus,
    isNarrow,
    tabsLabel: BOARD_LABELS.STATUS_TABS,
    sensors,
    draggedOrder,
    onDragStart: ({ active }) => {
      // cast: every draggable on the board registers its order as data (see useOrderCard)
      setDraggedOrder((active.data.current?.order as OrderSummary | undefined) ?? null)
    },
    onDragEnd: ({ active, over }) => {
      setDraggedOrder(null)
      // cast: droppable ids are the column statuses (see useBoardColumnView)
      const target = over?.id as OrderStatus | undefined
      const order = active.data.current?.order as OrderSummary | undefined
      if (!target || !order || order.status === target) return
      actions.moveOrder(order.id, target)
    },
    onDragCancel: () => setDraggedOrder(null),
  }
}
