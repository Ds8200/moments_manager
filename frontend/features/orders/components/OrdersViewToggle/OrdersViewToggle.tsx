'use client'
import type { ReactElement } from 'react'
import { useOrdersViewToggle } from './useOrdersViewToggle'
import styles from './OrdersViewToggle.module.scss'

export const OrdersViewToggle = (): ReactElement => {
  const { groupLabel, options } = useOrdersViewToggle()

  return (
    <div className={styles.group} role="group" aria-label={groupLabel}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className={option.isActive ? styles.active : styles.option}
          aria-pressed={option.isActive}
          onClick={option.onSelect}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
