import { render, screen, within, waitFor, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Provider, createStore } from 'jotai'
import { http, HttpResponse } from 'msw'
import { server } from '@/shared/mocks/server'
import { API_ENDPOINTS } from '@/shared/constants/apiEndpoints'
import { STATUS_LABELS } from '@/shared/enums/statusEnums'
import { OrdersBoard } from '../OrdersBoard'
import { BOARD_LABELS } from '../../../constants/boardLabels'
import type { OrderSummary } from '../../../types'

const push = vi.fn()
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }))

const ORDER: OrderSummary = {
  id: 'order-1',
  order_number: 'ORD-2026-0001',
  customer_id: 'c1',
  customer_name: 'לקוחה לדוגמה',
  date: '2026-12-01',
  due_datetime: null,
  urgency: 'urgent',
  status: 'new',
  is_paid: false,
  payment_method: null,
  total_amount: '100.00',
  total_profit: '50.00',
  notes: 'note',
  created_at: '2026-12-01T00:00:00Z',
  items: [
    { id: '1', product_name: 'שלט', quantity: 1 },
    { id: '2', product_name: 'פוסטר', quantity: 2 },
    { id: '3', product_name: 'מגנט', quantity: 3 },
  ],
}

let statusBody: unknown
let paymentBody: unknown

const renderBoard = (): void => {
  server.use(
    http.get(API_ENDPOINTS.ORDERS, ({ request }) => {
      const status = new URL(request.url).searchParams.get('status')
      const items = status === ORDER.status ? [ORDER] : []
      return HttpResponse.json({ items, total: items.length, page: 1, page_size: 20, pages: 1 })
    }),
    http.patch(API_ENDPOINTS.ORDER_STATUS(ORDER.id), async ({ request }) => {
      statusBody = await request.json()
      return HttpResponse.json(ORDER)
    }),
    http.patch(API_ENDPOINTS.ORDER_PAYMENT(ORDER.id), async ({ request }) => {
      paymentBody = await request.json()
      return HttpResponse.json(ORDER)
    }),
  )
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <Provider store={createStore()}>
        <OrdersBoard />
      </Provider>
    </QueryClientProvider>,
  )
}

const openMenu = async (): Promise<void> => {
  fireEvent.click(await screen.findByRole('button', { name: BOARD_LABELS.CARD_ACTIONS }))
}

describe('OrdersBoard', () => {
  beforeEach(() => {
    push.mockClear()
    statusBody = undefined
    paymentBody = undefined
  })
  afterEach(() => { delete (window as { matchMedia?: unknown }).matchMedia })

  it('shows each order in the column of its status', async () => {
    renderBoard()
    const column = screen.getByRole('region', { name: STATUS_LABELS.new })

    expect(await within(column).findByText(ORDER.customer_name)).toBeInTheDocument()
    expect(within(column).getByText('+1')).toBeInTheDocument()
    expect(within(column).getByText(BOARD_LABELS.CARD_HAS_NOTE)).toBeInTheDocument()
  })

  it('opens the order when the card is clicked', async () => {
    renderBoard()
    fireEvent.click(await screen.findByText(ORDER.customer_name))

    expect(push).toHaveBeenCalledWith('/orders/order-1')
  })

  it('moves an order from the card menu without opening it', async () => {
    renderBoard()
    await openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: `${BOARD_LABELS.MOVE_TO} ${STATUS_LABELS.ready}` }))

    await waitFor(() => expect(statusBody).toEqual({ status: 'ready' }))
    expect(push).not.toHaveBeenCalled()
  })

  it('marks an order as paid from the card menu', async () => {
    renderBoard()
    await openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: BOARD_LABELS.MARK_PAID_CASH }))

    await waitFor(() => expect(paymentBody).toEqual({ is_paid: true, payment_method: 'cash' }))
  })

  it('puts the order back when the server rejects the move', async () => {
    renderBoard()
    server.use(
      http.patch(API_ENDPOINTS.ORDER_STATUS(ORDER.id), () => new HttpResponse(null, { status: 500 })),
    )
    await openMenu()
    fireEvent.click(screen.getByRole('menuitem', { name: `${BOARD_LABELS.MOVE_TO} ${STATUS_LABELS.ready}` }))

    const column = screen.getByRole('region', { name: STATUS_LABELS.new })
    await waitFor(() => expect(within(column).getByText(ORDER.customer_name)).toBeInTheDocument())
  })

  it('shows one column with status tabs on a narrow screen', () => {
    Object.assign(window, {
      matchMedia: () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
    })
    renderBoard()

    expect(screen.getAllByRole('region')).toHaveLength(1)
    fireEvent.click(screen.getByRole('button', { name: new RegExp(STATUS_LABELS.ready) }))
    expect(screen.getByRole('region', { name: STATUS_LABELS.ready })).toBeInTheDocument()
  })
})
