import { renderHook, act } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { useOrdersBoard } from '../useOrdersBoard'

const moveOrder = vi.fn()

vi.mock('../useBoardActions', () => ({
  useBoardActions: () => ({ moveOrder }),
}))

const order = { id: 'order-1', status: 'new' }
const active = { data: { current: { order } } }
const drop = (target: string | null): DragEndEvent =>
  ({ active, over: target ? { id: target } : null }) as unknown as DragEndEvent

describe('useOrdersBoard drag and drop', () => {
  beforeEach(() => moveOrder.mockClear())

  it('tracks the dragged order until the drag ends or is cancelled', () => {
    const { result } = renderHook(() => useOrdersBoard())

    act(() => { result.current.onDragStart({ active } as unknown as DragStartEvent) })
    expect(result.current.draggedOrder).toEqual(order)

    act(() => { result.current.onDragCancel() })
    expect(result.current.draggedOrder).toBeNull()
  })

  it('moves the order when dropped on another column', () => {
    const { result } = renderHook(() => useOrdersBoard())

    act(() => { result.current.onDragEnd(drop('ready')) })

    expect(moveOrder).toHaveBeenCalledWith('order-1', 'ready')
  })

  it('does nothing when dropped on its own column or outside the board', () => {
    const { result } = renderHook(() => useOrdersBoard())

    act(() => { result.current.onDragEnd(drop('new')) })
    act(() => { result.current.onDragEnd(drop(null)) })

    expect(moveOrder).not.toHaveBeenCalled()
  })
})
