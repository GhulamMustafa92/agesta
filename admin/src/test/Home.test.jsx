import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import Home from '../pages/Home' // agar Home.jsx kahin aur hai to path badlein

const { mockNavigate, mockToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

vi.mock('axios', () => ({ default: { get: vi.fn() } }))
vi.mock('sonner', () => ({ toast: mockToast }))
vi.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }))

vi.mock('../context/AuthContext', async () => {
  const { createContext } = await import('react')
  return { authDataContext: createContext({ serverUrl: 'http://test-server' }) }
})

vi.mock('../components/Sidebar', () => ({
  default: ({ onLogout, onClose }) => (
    <div>
      <button onClick={onLogout}>Logout</button>
      {onClose && <button onClick={onClose}>Close menu</button>}
    </div>
  ),
}))

// month 0 se shuru hota hai: 11 = December
const day = (month, date) => new Date(2026, month, date, 10).toISOString()
const rs = (n) => `Rs ${n.toLocaleString()}`

const order = (id, name, phone, amount, status, createdAt, items = []) => ({
  _id: `aaaaaaaa${id}`,
  customer: { name, phone },
  amount,
  status,
  createdAt,
  items,
})

const orders = [
  order('order001', 'Ali', '111', 3000, 'Delivered', day(11, 15), [{ name: 'Shirt', qty: 3 }]),
  order('order002', 'Sara', '222', 1000, 'Pending', day(11, 14), [{ name: 'Jeans', qty: 1 }]),
  order('order003', 'Ali Old', '111', 2000, 'Delivered', day(10, 10), [{ name: 'Shirt', qty: 1 }]),
  order('order004', 'Bilal', '333', 5000, 'Cancelled', day(11, 13), [{ name: 'Jacket', qty: 10 }]),
]

const product = (name, price, month, date) => ({
  _id: name,
  name,
  price,
  image1: `${name}.png`,
  date: new Date(2026, month, date).getTime(),
})

const products = [
  product('Old Cap', 500, 9, 1),
  product('Polo', 1500, 11, 2),
  product('Hoodie', 2500, 11, 1),
  product('Kurta', 1800, 10, 5),
]

function mockApi({ orderData = { orders }, productData = { products } } = {}) {
  axios.get.mockImplementation((url) => {
    if (url.endsWith('/api/order/list')) return Promise.resolve({ data: orderData })
    if (url.endsWith('/api/product/list')) return Promise.resolve({ data: productData })
    return Promise.resolve({ data: {} })
  })
}

function setup() {
  const user = userEvent.setup()
  return { user, ...render(<Home />) }
}

const card = (label) => within(screen.getByText(label).closest('.rounded-2xl'))

describe('Dashboard (Home) page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // sirf Date fake hai, timers asli rehte hain
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(2026, 11, 15, 12))
    mockApi()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('loading state dikhata hai', () => {
    axios.get.mockReturnValue(new Promise(() => {}))
    setup()

    expect(screen.getAllByText('-')).toHaveLength(8)
    expect(screen.getAllByText('Loading...')).toHaveLength(3)
  })

  it('order aur product list API call karta hai', async () => {
    setup()
    await screen.findByText('Ali')

    expect(axios.get).toHaveBeenCalledWith('http://test-server/api/order/list')
    expect(axios.get).toHaveBeenCalledWith('http://test-server/api/product/list')
  })

  it('stats sahi calculate karta hai', async () => {
    setup()
    await screen.findByText('Ali')

    // Cancelled order revenue mein shamil nahi
    expect(card('Total Revenue').getByText(rs(6000))).toBeInTheDocument()
    expect(card('Total Revenue').getByText('+100.0%')).toBeInTheDocument()
    expect(card('Total Orders').getByText('4')).toBeInTheDocument()
    expect(card('Total Orders').getByText('+200.0%')).toBeInTheDocument()
    expect(card('Customers').getByText('3')).toBeInTheDocument()
    expect(card('Customers').getByText('+100.0%')).toBeInTheDocument()
    expect(card('Products').getByText('4')).toBeInTheDocument()
    expect(card('Products').getByText('+100.0%')).toBeInTheDocument()
  })

  it('weekly sales aur bars sahi dikhata hai', async () => {
    setup()
    await screen.findByText('Ali')

    expect(screen.getByText(`Last 7 days · ${rs(4000)}`)).toBeInTheDocument()
    expect(screen.getByTitle(rs(3000))).toHaveStyle({ height: '100%' })
    expect(screen.getByTitle(rs(1000))).toHaveStyle({ height: '33%' })
    expect(screen.getAllByTitle(rs(0))).toHaveLength(5)
  })

  it('top products mein cancelled items nahi aate', async () => {
    setup()
    await screen.findByText('Ali')

    expect(screen.getByText('4 sold')).toBeInTheDocument()
    expect(screen.getByText('1 sold')).toBeInTheDocument()
    expect(screen.queryByText('Jacket')).not.toBeInTheDocument()
  })

  it('recent orders nayi date se purani tak dikhata hai', async () => {
    setup()
    await screen.findByText('Ali')

    const rows = screen.getAllByRole('row').slice(1) // header row hata di
    expect(rows).toHaveLength(4)
    expect(rows[0]).toHaveTextContent('#ORDER001')
    expect(rows[3]).toHaveTextContent('#ORDER003')
  })

  it('sirf 5 recent orders dikhata hai', async () => {
    const many = Array.from({ length: 7 }, (_, i) =>
      order(`order10${i}`, `Customer ${i}`, `${i}`, 100, 'Pending', day(11, i + 1)),
    )
    mockApi({ orderData: { orders: many } })
    setup()
    await screen.findByText('Customer 6')

    expect(screen.getAllByRole('row')).toHaveLength(6) // header + 5
  })

  it('sirf 3 latest products dikhata hai', async () => {
    setup()

    expect(await screen.findByRole('img', { name: 'Polo' })).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(3)
    expect(screen.queryByText('Old Cap')).not.toBeInTheDocument()
  })

  it('API se seedha array aaye to bhi kaam karta hai', async () => {
    mockApi({ orderData: orders, productData: products })
    setup()

    expect(await screen.findByText('Ali')).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Polo' })).toBeInTheDocument()
  })

  it('data khali ho to empty messages dikhata hai', async () => {
    mockApi({ orderData: [], productData: [] })
    setup()

    expect(await screen.findByText('Abhi koi sale nahi hui.')).toBeInTheDocument()
    expect(screen.getByText('Abhi tak koi order nahi aaya.')).toBeInTheDocument()
    expect(screen.getByText('Koi product nahi hai.')).toBeInTheDocument()
  })

  it('pending order ho to notification dot dikhata hai', async () => {
    setup()
    await screen.findByText('Ali')

    const bell = screen.getByRole('button', { name: 'Notifications' })
    expect(bell.querySelector('span')).toBeInTheDocument()
  })

  it('data load fail ho to error dikhata hai', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    axios.get.mockRejectedValue(new Error('network'))
    setup()

    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('Dashboard data load nahi ho saka'),
    )
  })

  it.each([
    ['Add Product', '/add'],
    ['View All', '/order'],
    ['View All Products', '/list'],
  ])('"%s" button %s par le jata hai', async (name, path) => {
    const { user } = setup()
    await screen.findByText('Ali')
    await user.click(screen.getByRole('button', { name }))

    expect(mockNavigate).toHaveBeenCalledWith(path)
  })

  it('logout karta hai', async () => {
    const { user } = setup()
    await screen.findByText('Ali')
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    expect(axios.get).toHaveBeenCalledWith('http://test-server/api/auth/logout', {
      withCredentials: true,
    })
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
  })
})