import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import axios from 'axios'
import Add from '../pages/Add' // agar Add.jsx kahin aur hai to path badlein

const { mockNavigate, mockToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

vi.mock('axios', () => ({ default: { get: vi.fn(), post: vi.fn() } }))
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

const submitButton = () => screen.getByRole('button', { name: 'Add Product' })
const nameInput = () => screen.getByPlaceholderText('Type product name here')

async function fillText(user) {
  await user.type(nameInput(), 'Cotton Shirt')
  await user.type(
    screen.getByPlaceholderText('Write detailed description here'),
    'Soft cotton shirt',
  )
  await user.type(screen.getByPlaceholderText('2000'), '1500')
}

async function uploadImages(user, container, count = 4) {
  for (let i = 1; i <= count; i++) {
    const file = new File(['x'], `photo${i}.png`, { type: 'image/png' })
    await user.upload(container.querySelector(`#image${i}`), file)
  }
}

async function fillValidForm(user, container) {
  await fillText(user)
  await uploadImages(user, container)
  await user.click(screen.getByRole('button', { name: 'M' }))
}

function setup() {
  const user = userEvent.setup()
  return { user, ...render(<Add />) }
}

describe('Add product page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // jsdom mein ye function nahi hota
    URL.createObjectURL = vi.fn(() => 'blob:preview')
  })

  it('form default values ke saath render hota hai', () => {
    setup()
    const [category, subCategory] = screen.getAllByRole('combobox')

    expect(nameInput()).toHaveValue('')
    expect(category).toHaveValue('Men')
    expect(subCategory).toHaveValue('TopWear')
    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(submitButton()).toBeEnabled()
  })

  it('image select karne par preview dikhata hai', async () => {
    const { user, container } = setup()
    await uploadImages(user, container, 1)

    expect(screen.getByAltText('image1')).toHaveAttribute('src', 'blob:preview')
  })

  it('4 images na hon to error deta hai', async () => {
    const { user, container } = setup()
    await fillText(user)
    await uploadImages(user, container, 3)
    await user.click(submitButton())

    expect(mockToast.error).toHaveBeenCalledWith('Please select all 4 images!')
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('size select na ho to error deta hai', async () => {
    const { user, container } = setup()
    await fillText(user)
    await uploadImages(user, container)
    await user.click(submitButton())

    expect(mockToast.error).toHaveBeenCalledWith(
      'Select at least one product size.',
    )
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('sahi data API ko bhejta hai aur form reset karta hai', async () => {
    axios.post.mockResolvedValue({})
    const { user, container } = setup()
    const [category, subCategory] = screen.getAllByRole('combobox')

    await fillValidForm(user, container)
    await user.selectOptions(category, 'Women')
    await user.selectOptions(subCategory, 'WinterWear')
    await user.click(screen.getByRole('checkbox'))
    await user.click(submitButton())

    await waitFor(() =>
      expect(mockToast.success).toHaveBeenCalledWith(
        'Product added successfully!',
      ),
    )

    const [url, formData, config] = axios.post.mock.calls[0]
    expect(url).toBe('http://test-server/api/product/addproduct')
    expect(config).toEqual({ withCredentials: true })
    expect(formData.get('name')).toBe('Cotton Shirt')
    expect(formData.get('description')).toBe('Soft cotton shirt')
    expect(formData.get('price')).toBe('1500')
    expect(formData.get('category')).toBe('Women')
    expect(formData.get('subCategory')).toBe('WinterWear')
    expect(formData.get('bestSeller')).toBe('true')
    expect(JSON.parse(formData.get('size'))).toEqual(['M'])
    expect(formData.get('image4').name).toBe('photo4.png')

    expect(nameInput()).toHaveValue('')
    expect(category).toHaveValue('Men')
    expect(screen.queryByAltText('image1')).not.toBeInTheDocument()
  })

  it('size dobara click karne par hat jati hai', async () => {
    const { user, container } = setup()
    await fillValidForm(user, container)
    await user.click(screen.getByRole('button', { name: 'M' }))
    await user.click(submitButton())

    expect(mockToast.error).toHaveBeenCalledWith(
      'Select at least one product size.',
    )
  })

  it('request ke dauran button disabled hota hai', async () => {
    axios.post.mockReturnValue(new Promise(() => {}))
    const { user, container } = setup()
    await fillValidForm(user, container)
    await user.click(submitButton())

    expect(
      screen.getByRole('button', { name: 'Adding Product...' }),
    ).toBeDisabled()
  })

  it('server ka error message dikhata hai aur data rehne deta hai', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {})
    axios.post.mockRejectedValue({
      response: { data: { message: 'Not authorized' } },
    })
    const { user, container } = setup()
    await fillValidForm(user, container)
    await user.click(submitButton())

    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('Not authorized'),
    )
    expect(nameInput()).toHaveValue('Cotton Shirt')
    expect(submitButton()).toBeEnabled()
  })

  it('logout ke baad login page par le jata hai', async () => {
    axios.get.mockResolvedValue({})
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    expect(axios.get).toHaveBeenCalledWith(
      'http://test-server/api/auth/logout',
      { withCredentials: true },
    )
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
  })

  it('logout fail ho to error dikhata hai', async () => {
    axios.get.mockRejectedValue(new Error('network'))
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('Logout failed. Try Again.'),
    )
    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it('mobile menu khulta aur band hota hai', async () => {
    const { user } = setup()
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(1)
  })
})