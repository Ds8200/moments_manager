import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useOrdersViewToggle } from '../useOrdersViewToggle'

describe('useOrdersViewToggle', () => {
  it('starts on the board and switches to the table', () => {
    const { result } = renderHook(() => useOrdersViewToggle())
    expect(result.current.options[0].isActive).toBe(true)

    act(() => { result.current.options[1].onSelect() })

    expect(result.current.options[1].isActive).toBe(true)
  })
})
