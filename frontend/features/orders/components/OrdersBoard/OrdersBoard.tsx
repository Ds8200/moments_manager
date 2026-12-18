'use client'
import type { ReactElement } from 'react'
import { DndContext, DragOverlay } from '@dnd-kit/core'
import { useOrdersBoard } from './useOrdersBoard'
import { BoardColumn } from './BoardColumn/BoardColumn'
import { BoardTab } from './BoardTab/BoardTab'
import { OrderCard } from './OrderCard/OrderCard'
import { DropdownMenu } from '@/shared/components/DropdownMenu/DropdownMenu'
import styles from './OrdersBoard.module.scss'

export const OrdersBoard = (): ReactElement => {
  const {
    statuses,
    visibleStatuses,
    activeStatus,
    selectStatus,
    isNarrow,
    tabsLabel,
    sensors,
    draggedOrder,
    onDragStart,
    onDragEnd,
    onDragCancel,
    getCardProps,
    menuState,
    closeMenu,
  } = useOrdersBoard()

  return (
    <div className={styles.board}>
      {isNarrow && (
        <div className={styles.tabs} role="group" aria-label={tabsLabel}>
          {statuses.map((status) => (
            <BoardTab key={status} status={status} isActive={status === activeStatus} onSelect={selectStatus} />
          ))}
        </div>
      )}

      <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={onDragCancel}>
        <div className={styles.columns}>
          {visibleStatuses.map((status) => (
            <BoardColumn key={status} status={status} isDraggable={!isNarrow} getCardProps={getCardProps} />
          ))}
        </div>
        <DragOverlay>
          {draggedOrder && <OrderCard order={draggedOrder} isOverlay />}
        </DragOverlay>
      </DndContext>

      <DropdownMenu state={menuState} onClose={closeMenu} />
    </div>
  )
}
