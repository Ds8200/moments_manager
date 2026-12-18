'use client'
import { useBoardColumn } from '../../../queries/useBoardColumn'
import { STATUS_LABELS, type OrderStatus } from '@/shared/enums/statusEnums'

export interface BoardTabProps {
  status: OrderStatus
  isActive: boolean
  onSelect: (status: OrderStatus) => void
}

export interface UseBoardTabReturn {
  label: string
  count: number | undefined
  onClick: () => void
}

export const useBoardTab = ({ status, onSelect }: BoardTabProps): UseBoardTabReturn => {
  const { data } = useBoardColumn(status)

  return {
    label: STATUS_LABELS[status],
    count: data?.pages[0]?.total,
    onClick: () => onSelect(status),
  }
}
