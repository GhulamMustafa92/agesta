import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import List from '../pages/List' // agar List.jsx kahin aur hai to path badlein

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

const products = [
  {
    _id: '1', name: 'Polo', category: 'Men', subCategory: 'TopWear',
    price: 1500, size: ['S', 'M'], bestSeller: true,
    date: new Date(2026, 0, 10).getTime(), image1: 'polo.png',
  },
  {
    _id: '2', name: 'Jeans', category: 'Women', subCategory: 'BottomWear',
    price: 3000, size: '["L"]', bestSeller: false,
    date: new Date(2026, 2, 10).getTime(), image1: 'jeans.png',
  },
  {
    _id: '3', name: 'Jacket', category: 'Kids', subCategory: 'WinterWear',
    price: 4500, size: 'kharab-data', bestSeller: false,
    date: new Date(2026, 1, 10).getTime(), image1: 'jacket.png',
  },
]

const reply = (body, status = 200) =>
  Promise.resolve({ ok: status < 400, status, json: async () => body })

let fetchMock

// list, delete aur update ke alag jawab
function mockFetch({ list, remove, update } = {}) {
  fetchMock.mockImplementation((url, options = {}) => {
    if (options.method === 'DELETE') return remove ?? reply({})
    if (options.method === 'PUT') return update ?? reply({})
    return list ?? reply({ products })
  })
}

const names = () => screen.getAllByRole('img').map((img) => img.alt)
const card = (label) => within(screen.getByText(label).closest('.rounded-2xl'))
const callsFor = (method) =>
  fetchMock.mock.calls.filter(([, options]) => options?.method === method)

async function setup() {
  const user = userEvent.setup()
  render(<List />)
  await screen.findByRole('img', { name: 'Polo' })
  return { user }
}

describe('Product List page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    mockFetch()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('loading state dikhata hai', () => {
    mockFetch({ list: new Promise(() => {}) })
    render(<List />)

    expect(screen.getByText('Loading products...')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /refresh/i })).toBeDisabled()
  })

  it('products newest pehle dikhata hai', async () => {
    await setup()

    expect(names()).toEqual(['Jeans', 'Jacket', 'Polo'])
    expect(fetchMock.mock.calls[0][0]).toContain('/api/product/list')
  })

  it('stats sahi dikhata hai', async () => {
    await setup()

    expect(card('Total Products').getByText('3')).toBeInTheDocument()
    expect(card('Best Sellers').getByText('1')).toBeInTheDocument()
    expect(card('Categories').getByText('3')).toBeInTheDocument()
    expect(
      card('Avg. Price').getByText(`PKR ${(3000).toLocaleString()}`),
    ).toBeInTheDocument()
  })

  it('sizes ko array aur JSON string dono se parhta hai', async () => {
    await setup()
    const [jeans, jacket, polo] = screen.getAllByRole('row').slice(1)

    expect(within(jeans).getByText('L')).toBeInTheDocument()
    expect(within(jacket).getByText('-')).toBeInTheDocument()
    expect(within(polo).getByText('M')).toBeInTheDocument()
  })

  it('name ya sub category se search karta hai', async () => {
    const { user } = await setup()
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'bottom')

    expect(names()).toEqual(['Jeans'])
  })

  it('category se filter aur Clear karta hai', async () => {
    const { user } = await setup()
    await user.selectOptions(screen.getByLabelText('Filter by category'), 'Kids')
    expect(names()).toEqual(['Jacket'])

    await user.click(screen.getByRole('button', { name: /clear/i }))
    expect(names()).toHaveLength(3)
  })

  it.each([
    ['low', ['Polo', 'Jeans', 'Jacket']],
    ['high', ['Jacket', 'Jeans', 'Polo']],
    ['name', ['Jacket', 'Jeans', 'Polo']],
  ])('"%s" sorting sahi hai', async (value, expected) => {
    const { user } = await setup()
    await user.selectOptions(screen.getByLabelText('Sort products'), value)

    expect(names()).toEqual(expected)
  })

  it('search mein kuch na mile to message dikhata hai', async () => {
    const { user } = await setup()
    await user.type(screen.getByRole('searchbox', { name: 'Search products' }), 'xyz')

    expect(screen.getByText('No products found')).toBeInTheDocument()
    expect(
      screen.getByText('Search ya filter change karke dobara try karein.'),
    ).toBeInTheDocument()
  })

  it('8 se zyada products par pagination karta hai', async () => {
    const many = Array.from({ length: 10 }, (_, i) => ({
      ...products[0],
      _id: `p${i}`,
      name: i === 0 ? 'Polo' : `Item ${i}`,
      date: 100 - i,
    }))
    mockFetch({ list: reply(many) })
    const { user } = await setup()

    expect(names()).toHaveLength(8)
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Next page' }))

    expect(names()).toEqual(['Item 8', 'Item 9'])
    expect(screen.getByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
  })

  it('list fail ho to error dikhata aur band karta hai', async () => {
    const user = userEvent.setup()
    mockFetch({ list: reply({}, 500) })
    render(<List />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error (500)')
    await user.click(screen.getByRole('button', { name: 'Dismiss error' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('Refresh dobara list mangwata hai', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: /refresh/i }))

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  })

  it('confirm cancel karne par delete nahi karta', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Delete Polo' }))

    expect(callsFor('DELETE')).toHaveLength(0)
  })

  it('product delete karta hai', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Delete Polo' }))

    await waitFor(() => expect(names()).toEqual(['Jeans', 'Jacket']))
    expect(callsFor('DELETE')[0][0]).toContain('/api/product/remove/1')
    expect(mockToast.success).toHaveBeenCalledWith('Product deleted successfully')
  })

  it('delete fail ho to product rehta hai', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    mockFetch({ remove: reply({}, 500) })
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Delete Polo' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Server error (500)')
    expect(names()).toContain('Polo')
  })

  it('product edit karke save karta hai', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Edit Polo' }))

    const name = screen.getByDisplayValue('Polo')
    await user.clear(name)
    await user.type(name, 'New Polo')
    const price = screen.getByDisplayValue('1500')
    await user.clear(price)
    await user.type(price, '1800')
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByRole('img', { name: 'New Polo' })).toBeInTheDocument()
    const [url, options] = callsFor('PUT')[0]
    expect(url).toContain('/api/product/update/1')
    expect(JSON.parse(options.body)).toMatchObject({
      name: 'New Polo',
      price: 1800,
      bestSeller: true,
    })
    expect(screen.queryByText('Edit Product')).not.toBeInTheDocument()
  })

  it('update fail ho to modal khula rehta hai', async () => {
    mockFetch({ update: reply({ message: 'Not authorized' }, 401) })
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Edit Polo' }))
    await user.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Not authorized')
    expect(screen.getByText('Edit Product')).toBeInTheDocument()
  })

  it('Cancel se modal band hota hai', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Edit Polo' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByText('Edit Product')).not.toBeInTheDocument()
    expect(callsFor('PUT')).toHaveLength(0)
  })

  it('logout karta hai', async () => {
    axios.get.mockResolvedValue({})
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
  })
})