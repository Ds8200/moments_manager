import { formatShortDate } from '@/shared/utils/formatters'
import { BOARD_LABELS } from '../constants/boardLabels'

export interface DueInfo {
  label: string
  isOverdue: boolean
}

const DAY_MS = 86_400_000
const WEEK_DAYS = 7

const startOfDay = (date: Date): number =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()

// Calendar-day wording ("today", "tomorrow", weekday) is quicker to scan than a full date.
export const getDueInfo = (due: string, isOpen: boolean, now: Date = new Date()): DueInfo => {
  const dueDate = new Date(due)
  // round: a DST switch makes one day 23 or 25 hours long
  const days = Math.round((startOfDay(dueDate) - startOfDay(now)) / DAY_MS)

  if (!isOpen) return { label: formatShortDate(dueDate), isOverdue: false }
  if (days < 0) {
    return { label: `${BOARD_LABELS.DUE_OVERDUE} · ${formatShortDate(dueDate)}`, isOverdue: true }
  }
  if (days === 0) return { label: BOARD_LABELS.DUE_TODAY, isOverdue: false }
  if (days === 1) return { label: BOARD_LABELS.DUE_TOMORROW, isOverdue: false }
  if (days < WEEK_DAYS) {
    const weekday = new Intl.DateTimeFormat('he-IL', { weekday: 'long' }).format(dueDate)
    return { label: weekday, isOverdue: false }
  }
  return { label: formatShortDate(dueDate), isOverdue: false }
}
