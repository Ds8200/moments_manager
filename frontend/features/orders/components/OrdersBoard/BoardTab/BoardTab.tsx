'use client'
import type { ReactElement } from 'react'
import { useBoardTab, type BoardTabProps } from './useBoardTab'
import styles from './BoardTab.module.scss'

export const BoardTab = (props: BoardTabProps): ReactElement => {
  const { label, count, onClick } = useBoardTab(props)

  return (
    <button
      type="button"
      className={props.isActive ? styles.active : styles.tab}
      aria-pressed={props.isActive}
      onClick={onClick}
    >
      <span>{label}</span>
      <span className={styles.count}>{count}</span>
    </button>
  )
}
