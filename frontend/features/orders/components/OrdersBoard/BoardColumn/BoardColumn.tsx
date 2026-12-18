'use client'
import type { ReactElement } from 'react'
import { useBoardColumnView, type BoardColumnProps } from './useBoardColumnView'
import { OrderCard } from '../OrderCard/OrderCard'
import styles from './BoardColumn.module.scss'

export const BoardColumn = (props: BoardColumnProps): ReactElement => {
  const {
    setDropRef,
    isOver,
    title,
    total,
    orders,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    emptyText,
    errorText,
    loadMoreText,
  } = useBoardColumnView(props)

  return (
    <section
      ref={setDropRef}
      className={`${styles.column} ${styles[props.status]} ${isOver ? styles.over : ''}`}
      aria-label={title}
    >
      <header className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={styles.count}>{total}</span>
      </header>

      <div className={styles.list}>
        {isPending && (
          <>
            <div className={styles.skeleton} />
            <div className={styles.skeleton} />
          </>
        )}
        {isError && <p className={styles.message}>{errorText}</p>}
        {isEmpty && <p className={styles.message}>{emptyText}</p>}
        {orders.map((order) => (
          <OrderCard
            key={order.id}
            order={order}
            isDraggable={props.isDraggable}
            cardProps={props.getCardProps(order)}
          />
        ))}
        {hasMore && (
          <button type="button" className={styles.more} disabled={isLoadingMore} onClick={loadMore}>
            {loadMoreText}
          </button>
        )}
      </div>
    </section>
  )
}
