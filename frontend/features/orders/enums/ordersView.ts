export const ORDERS_VIEW = {
  BOARD: 'board',
  TABLE: 'table',
} as const

export type OrdersView = (typeof ORDERS_VIEW)[keyof typeof ORDERS_VIEW]
