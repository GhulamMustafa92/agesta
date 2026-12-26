import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import axios from 'axios'
import Login from '../pages/Login' // agar Login.jsx kahin aur hai to path badlein

const { mockNavigate, mockToast } = vi.hoisted(() => ({
  mockNavigate: vi.fn(),
  mockToast: vi.fn(),
}))

vi.mock('axios', () => ({ default: { post: vi.fn() } }))
vi.mock('sonner', () => ({ toast: mockToast, Toaster: () => null }))
vi.mock('react-router-dom', () => ({ useNavigate: () => mockNavigate }))

vi.mock('../context/AuthContext.jsx', () => ({
  useDataContext: () => ({ serverUrl: 'http://test-server' }),
}))

const emailInput = () => screen.getByLabelText('Email')
const passwordInput = () => screen.getByLabelText('Password')
const loginButton = () => screen.getByRole('button', { name: 'Log in' })

function setup() {
  const user = userEvent.setup()
  render(<Login />)
  return { user }
}

async function login(user, email = 'admin@example.com', password = 'secret123') {
  if (email) await user.type(emailInput(), email)
  if (password) await user.type(passwordInput(), password)
  await user.click(loginButton())
}

describe('Admin Login page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'log').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('form render hota hai', () => {
    setup()

    expect(emailInput()).toHaveValue('')
    expect(passwordInput()).toHaveValue('')
    expect(loginButton()).toBeEnabled()
  })

  it.each([
    ['dono khali', '', ''],
    ['email khali', '', 'secret123'],
    ['password khali', 'admin@example.com', ''],
  ])('%s hon to error deta hai', async (_label, email, password) => {
    const { user } = setup()
    await login(user, email, password)

    expect(screen.getByText('Email and Password must be required!')).toBeInTheDocument()
    expect(axios.post).not.toHaveBeenCalled()
  })

  it('password show aur hide karta hai', async () => {
    const { user } = setup()
    expect(passwordInput()).toHaveAttribute('type', 'password')

    await user.click(screen.getByRole('button', { name: 'Show password' }))
    expect(passwordInput()).toHaveAttribute('type', 'text')

    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(passwordInput()).toHaveAttribute('type', 'password')
  })

  it('sahi login par API call aur redirect karta hai', async () => {
    axios.post.mockResolvedValue({ data: {} })
    const { user } = setup()
    await login(user)

    expect(axios.post).toHaveBeenCalledWith(
      'http://test-server/api/auth/adminlogin',
      { email: 'admin@example.com', password: 'secret123' },
      { withCredentials: true },
    )
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith('/admin'))
    expect(mockToast).toHaveBeenCalledWith('Login Successfully')
  })

  it('request ke dauran button disabled hota hai', async () => {
    axios.post.mockReturnValue(new Promise(() => {}))
    const { user } = setup()
    await login(user)

    expect(screen.getByRole('button', { name: 'Loging...' })).toBeDisabled()
  })

  it.each([
    [{ response: { data: { message: 'Invalid credentials' } } }, 'Invalid credentials'],
    [new Error('Network Error'), 'Network Error'],
    [{}, 'Login failed. Dobara try karein.'],
  ])('fail hone par sahi message dikhata hai (%#)', async (failure, message) => {
    axios.post.mockRejectedValue(failure)
    const { user } = setup()
    await login(user)

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(mockNavigate).not.toHaveBeenCalled()
    expect(loginButton()).toBeEnabled()
  })
})