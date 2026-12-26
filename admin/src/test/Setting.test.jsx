import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import Setting from '../pages/Setting' // agar file ka naam ya path alag hai to badlein

const { mockNavigate, mockToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: Object.assign(vi.fn(), { success: vi.fn(), error: vi.fn() }),
}))

vi.mock('axios', () => ({ default: { get: vi.fn(), put: vi.fn() } }))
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

const profile = {
  adminName: 'Ali Admin',
  adminEmail: 'ali@example.com',
  emailAlerts: false,
  orderNotifications: true,
}

const nameInput = () => screen.getByPlaceholderText('Enter name')
const emailInput = () => screen.getByPlaceholderText('admin@gmail.com')
const saveButton = () => screen.getByRole('button', { name: 'Save Preferences' })
const toggle = (label) =>
  within(screen.getByText(label).closest('.rounded-xl')).getByRole('button')

// profile load hone tak wait karta hai
async function setup() {
  const user = userEvent.setup()
  render(<Setting />)
  await waitFor(() => expect(saveButton()).toBeEnabled())
  return { user }
}

describe('Admin Settings page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
    axios.get.mockResolvedValue({ data: profile })
    axios.put.mockResolvedValue({ data: {} })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('profile load karke form bharta hai', async () => {
    await setup()

    expect(axios.get).toHaveBeenCalledWith('http://test-server/api/setting/get', {
      withCredentials: true,
    })
    expect(nameInput()).toHaveValue('Ali Admin')
    expect(emailInput()).toHaveValue('ali@example.com')
    expect(toggle('Email Alerts')).toHaveClass('bg-black/20')
    expect(toggle('New Order Notifications')).toHaveClass('bg-red-600')
  })

  it('preferences na hon to dono toggles on rehte hain', async () => {
    axios.get.mockResolvedValue({ data: {} })
    await setup()

    expect(toggle('Email Alerts')).toHaveClass('bg-red-600')
    expect(toggle('New Order Notifications')).toHaveClass('bg-red-600')
  })

  it('badli hui settings save karta hai', async () => {
    axios.put.mockResolvedValue({ data: { message: 'Saved' } })
    const { user } = await setup()

    await user.clear(nameInput())
    await user.type(nameInput(), 'New Name')
    await user.click(toggle('Email Alerts'))
    await user.click(toggle('New Order Notifications'))
    await user.click(saveButton())

    expect(axios.put).toHaveBeenCalledWith(
      'http://test-server/api/setting/update',
      {
        adminName: 'New Name',
        adminEmail: 'ali@example.com',
        emailAlerts: true,
        orderNotifications: false,
      },
      { withCredentials: true },
    )
    await waitFor(() => expect(mockToast.success).toHaveBeenCalledWith('Saved'))
  })

  it('server message na ho to default success message dikhata hai', async () => {
    const { user } = await setup()
    await user.click(saveButton())

    await waitFor(() =>
      expect(mockToast.success).toHaveBeenCalledWith(
        'Profile & notifications updated successfully!',
      ),
    )
  })

  it('naam khali ho to save nahi karta', async () => {
    const { user } = await setup()
    await user.clear(nameInput())
    await user.click(saveButton())

    expect(axios.put).not.toHaveBeenCalled()
  })

  it('save ke dauran button disabled hota hai', async () => {
    axios.put.mockReturnValue(new Promise(() => {}))
    const { user } = await setup()
    await user.click(saveButton())

    expect(screen.getByRole('button', { name: 'Saving...' })).toBeDisabled()
  })

  it('save fail ho to error dikhata hai', async () => {
    axios.put.mockRejectedValue({ response: { data: { message: 'Not authorized' } } })
    const { user } = await setup()
    await user.click(saveButton())

    await waitFor(() => expect(mockToast.error).toHaveBeenCalledWith('Not authorized'))
    expect(saveButton()).toBeEnabled()
  })

  it('profile load fail ho to error dikhata hai', async () => {
    axios.get.mockRejectedValue(new Error('network'))
    await setup()

    await waitFor(() =>
      expect(mockToast.error).toHaveBeenCalledWith('Profile load nahi ho saki'),
    )
  })

  it('logout karta hai', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Logout' }))

    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/login'))
  })

  it('mobile menu khulta aur band hota hai', async () => {
    const { user } = await setup()
    await user.click(screen.getByRole('button', { name: 'Open menu' }))
    expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(2)

    await user.click(screen.getByRole('button', { name: 'Close menu' }))
    expect(screen.getAllByRole('button', { name: 'Logout' })).toHaveLength(1)
  })
})