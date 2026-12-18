'use client'
import type { ReactElement } from 'react'
import { useOrderCard, type OrderCardProps } from './useOrderCard'
import styles from './OrderCard.module.scss'

export const OrderCard = (props: OrderCardProps): ReactElement => {
  const {
    setDragRef,
    dragListeners,
    isDragging,
    urgency,
    urgencyLabel,
    products,
    hiddenProducts,
    due,
    duePrefix,
    amount,
    paymentLabel,
    isPaid,
    noteText,
    actionsLabel,
    onActionsClick,
    onActionsKeyDown,
  } = useOrderCard(props)

  return (
    <article
      ref={setDragRef}
      className={`${styles.card} ${styles[urgency]} ${isDragging ? styles.dragging : ''}`}
      {...props.cardProps}
      {...dragListeners}
    >
      <div className={styles.head}>
        <div className={styles.identity}>
          <span className={styles.customer}>{props.order.customer_name}</span>
          <span className={styles.number}>#{props.order.order_number}</span>
        </div>
        <button
          type="button"
          className={styles.actions}
          aria-label={actionsLabel}
          onClick={onActionsClick}
          onKeyDown={onActionsKeyDown}
        >
          ⋯
        </button>
      </div>

      {urgencyLabel && <span className={styles.badge}>{urgencyLabel}</span>}

      <ul className={styles.products}>
        {products.map((product, index) => (
          <li key={index}>{product}</li>
        ))}
        {hiddenProducts > 0 && <li>+{hiddenProducts}</li>}
      </ul>

      {due && (
        <span className={due.isOverdue ? styles.overdue : styles.due}>
          {duePrefix} {due.label}
        </span>
      )}

      <div className={styles.foot}>
        <span className={styles.amount}>{amount}</span>
        <span className={isPaid ? styles.paid : styles.unpaid}>{paymentLabel}</span>
      </div>

      {noteText && <span className={styles.note}>{noteText}</span>}
    </article>
  )
}
