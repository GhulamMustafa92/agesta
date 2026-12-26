import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import Order from '../pages/Orders' // agar Order.jsx kahin aur hai to path badlein

const { mockNavigate, mockToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

vi.mock('axios', () => ({ default: { get: vi.fn() } }))
vi.mock('sonner', () => ({ toast: mockToast }))
vi.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }))

vi.mock('../context/AuthContext', async () => {
  const { createContext } = await import('react')
  return { authDataContext: createContext({}) }
})

vi.mock('../components/Sidebar', () => ({
  default: ({ onLogout }) => <button onClick={onLogout}>Logout</button>,
}))

const orders = [
  {
    _id: 'aaaaaaaaorder001',
    customer: {
      name: 'Ali', phone: '03001111111',
      email: 'ali@example.com', address: 'Model Town, Lahore',
    },
    items: [{ product: 'p1', name: 'Shirt', size: 'M', qty: 2, price: 1400, image: 'shirt.png' }],
    subtotal: 2800, deliveryFee: 200, amount: 3000,
    status: 'Pending', createdAt: '2026-12-01T10:00:00Z',
  },
  {
    _id: 'aaaaaaaaorder002',
    customer: { name: 'Sara', phone: '03002222222' },
    items: [{ product: 'p2', name: 'Jeans', qty: 1, price: 1000 }],
    amount: 1000, status: 'Delivered', createdAt: '2026-12-03T10:00:00Z',
  },
  {
    _id: 'aaaaaaaaorder003',
    customer: { name: 'Bilal', phone: '03003333333' },
    items: [],
    amount: 5000, status: 'Cancelled', createdAt: '2026-12-02T10:00:00Z',
  },
]

const reply = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: async () => body })

let fetchMock
let storage

function mockFetch({ list, patch } = {}) {
  fetchMock.mockImplementation((url, options = {}) => {
    if (options.method === 'PATCH') return patch ?? reply({})
    return list ?? reply({ orders })
  })
}

const row = (name) => screen.getByText(name).closest('tr')
const card = (label) =>
  within(screen.getByText(label, { selector: 'p' }).closest('.rounded-2xl'))
const statusSelect = () =>
  screen.getByRole('combobox', { name: 'Update status for order order001' })
const searchBox = () => screen.getByRole('searchbox', { name: 'Search orders' })
const bell = () => screen.getByRole('button', { name: 'Notifications' })

async function setup() {
  const user = userEvent.setup()
  const view = render(<Order />)
  await screen.findByText('Ali')
  return { user, ...view }
}

describe('Order Management page', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    storage = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (key) => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, String(value)),
    })

    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    mockFetch()

    // jsdom mein scrollIntoView nahi hota
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('loading state dikhata hai', () => {
    mockFetch({ list: new Promise(() => {}) })
    render(<Order />)

    expect(screen.getByText('Loading orders...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /refresh/i })).toBeDisabled()
  })

  it('orders aur stats sahi dikhata hai', async () => {
    await setup()

    expect(screen.getByText('#ORDER001')).toBeInTheDocument()
    expect(card('Total Orders').getByText('3')).toBeInTheDocument()
    expect(card('Pending').getByText('1')).toBeInTheDocument()
    expect(card('Delivered').getByText('1')).toBeInTheDocument()
    // Cancelled order revenue mein nahi
    expect(
      card('Revenue').getByText(`PKR ${(4000).toLocaleString()}`),
    ).toBeInTheDocument()
    expect(within(row('Ali')).getByText('2 items')).toBeInTheDocument()
    expect(within(row('Sara')).getByText('1 item')).toBeInTheDocument()
  })

  it.each([
    ['sara', 'Sara'],
    ['0300333', 'Bilal'],
    ['order001', 'Ali'],
  ])('"%s" search karne par %s milta hai', async (query, name) => {
    const { user } = await setup()
    await user.type(searchBox(), query)

    expect(screen.getAllByRole('row')).toHaveLength(2) // header + 1
    expect(screen.getByText(name)).toBeInTheDocument()
  })

  it('status se filter aur Clear karta hai', async () => {
    const { user } = await setup()
    await user.selectOptions(screen.getByLabelText('Filter by status'), 'Delivered')

    expect(screen.getAllByRole('row')).toHaveLength(2)
    expect(screen.getByText('Sara')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /clear/i }))
    expect(screen.getAllByRole('row')).toHaveLength(4)
  })

  it('kuch na mile to message dikhata hai', async () => {
    const { user } = await setup()
    await user.type(searchBox(), 'xyz')

    expect(screen.getByText('No orders found')).toBeInTheDocument()
  })

  it('order ki details khulti aur band hoti hain', async () => {
    const { user } = await setup()
    const toggle = within(row('Ali')).getByRole('button', { name: 'Toggle details' })
    await user.click(toggle)

    expect(screen.getByText(/Size: M · Qty: 2/)).toBeInTheDocument()
    expect(screen.getByText('Model Town, Lahore')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: '03001111111' })).toHaveAttribute(
      'href',
      'tel:03001111111',
    )
    expect(screen.getByText('Payment: COD')).toBeInTheDocument()

    await user.click(toggle)
    expect(screen.queryByText('Model Town, Lahore')).not.toBeInTheDocument()
  })

  it('status update karta hai', async () => {
    const { user } = await setup()
    await user.selectOptions(statusSelect(), 'Shipped')

    const [url, options] = fetchMock.mock.calls.find(([, o]) => o?.method === 'PATCH')
    expect(url).toContain('/api/order/status/aaaaaaaaorder001')
    expect(JSON.parse(options.body)).toEqual({ status: 'Shipped' })
    expect(statusSelect()).toHaveValue('Shipped')
    await waitFor(() =>
      expect(mockToast.success).toHaveBeenCalledWith('Order status updated'),
    )
  })

  it('update ke dauran select disabled hota hai', async () => {
    mockFetch({ patch: new Promise(() => {}) })
    const { user } = await setup()
    await user.selectOptions(statusSelect(), 'Shipped')

    expect(statusSelect()).toBeDisabled()
  })

  it('update fail ho to purana status wapas aata hai', async () => {
    mockFetch({ patch: reply({}, 500) })
    const { user } = await setup()
    await user.selectOptions(statusSelect(), 'Shipped')

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error (500)')
    expect(statusSelect()).toHaveValue('Pending')

    await user.click(screen.getByRole('button', { name: 'Dismiss error' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('list fail ho to error dikhata hai', async () => {
    mockFetch({ list: reply({}, 500) })
    render(<Order />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error (500)')
  })

  it('notifications newest pehle dikhata hai', async () => {
    const { user } = await setup()
    expect(bell()).toHaveTextContent('3')

    await user.click(bell())
    const items = screen.getAllByRole('button', { name: /new order from/i })

    expect(items[0]).toHaveTextContent('Sara')
    expect(items[1]).toHaveTextContent('Bilal')
    expect(items[2]).toHaveTextContent('Ali')

    await user.click(screen.getByRole('button', { name: 'Close notifications' }))
    expect(screen.queryByText('Order Notifications')).not.toBeInTheDocument()
  })

  it('notification click karne par read mark karke order kholta hai', async () => {
    const { user } = await setup()
    await user.click(bell())
    await user.click(screen.getByRole('button', { name: /new order from ali/i }))

    expect(bell()).toHaveTextContent('2')
    expect(screen.getByText('Model Town, Lahore')).toBeInTheDocument()
    expect(JSON.parse(storage.get('readOrderIds'))).toEqual(['aaaaaaaaorder001'])
    await waitFor(() => expect(Element.prototype.scrollIntoView).toHaveBeenCalled())
  })

  it('pehle se read orders count mein nahi aate', async () => {
    storage.set('readOrderIds', JSON.stringify(orders.map((o) => o._id)))
    await setup()

    expect(bell()).toHaveTextContent('')
  })

  it('kharab localStorage data par crash nahi hota', async () => {
    storage.set('readOrderIds', 'kharab')
    await setup()

    expect(bell()).toHaveTextContent('3')
  })

  it('har 15 second baad orders dobara mangwata hai', async () => {
    const intervalSpy = vi.spyOn(window, 'setInterval')
    const clearSpy = vi.spyOn(window, 'clearInterval')
    const { unmount } = await setup()

    const index = intervalSpy.mock.calls.findIndex(([, ms]) => ms === 15000)
    expect(index).toBeGreaterThanOrEqual(0)

    const poll = intervalSpy.mock.calls[index][0]
    await act(async () => {
      poll()
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)

    unmount()
    expect(clearSpy).toHaveBeenCalledWith(intervalSpy.mock.results[index].value)
  })

  it('logout karta hai', async () => {
    axios.get.mockResolvedValue({})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
  })
})
