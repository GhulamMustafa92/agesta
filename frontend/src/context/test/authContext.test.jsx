import { renderHook, waitFor, act, render, screen } from "@testing-library/react";
import { useContext } from "react";
import { vi } from "vitest";
import axios from "axios";
import AuthContext, { authDataContext } from "../authContext";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));

const USER = { id: "u1", name: "Ali", email: "ali@test.com" };

const wrapper = ({ children }) => <AuthContext>{children}</AuthContext>;

const renderAuth = () =>
  renderHook(() => useContext(authDataContext), { wrapper });

beforeEach(() => {
  vi.resetAllMocks();
});

// ---------- Provider basics ----------
describe("AuthContext - provider", () => {
 test("renders its children", async () => {
  axios.get.mockResolvedValue({ data: { user: null } });

  render(
    <AuthContext>
      <p>child content</p>
    </AuthContext>,
  );

  expect(screen.getByText("child content")).toBeInTheDocument();
  await waitFor(() => expect(axios.get).toHaveBeenCalled());
});

  test("context is null outside the provider", () => {
    const { result } = renderHook(() => useContext(authDataContext));
    expect(result.current).toBeNull();
  });

  test("exposes serverUrl, currentUser, authLoading and refreshAuth", async () => {
    axios.get.mockResolvedValue({ data: { user: null } });
    const { result } = renderAuth();

    expect(result.current.serverUrl).toBe("http://localhost:8000");
    expect(typeof result.current.refreshAuth).toBe("function");
    expect(result.current).toHaveProperty("currentUser");
    expect(result.current).toHaveProperty("authLoading");

    await waitFor(() => expect(result.current.authLoading).toBe(false));
  });
});

// ---------- Auto check on mount ----------
describe("AuthContext - check on mount", () => {
  test("authLoading is true until the request finishes", async () => {
    axios.get.mockReturnValue(new Promise(() => {}));
    const { result } = renderAuth();

    expect(result.current.authLoading).toBe(true);
    expect(result.current.currentUser).toBeNull();
  });

  test("calls /api/auth/me with credentials once", async () => {
    axios.get.mockResolvedValue({ data: { user: USER } });
    const { result } = renderAuth();

    await waitFor(() => expect(result.current.authLoading).toBe(false));

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get).toHaveBeenCalledWith(
      "http://localhost:8000/api/auth/me",
      { withCredentials: true },
    );
  });

  test("sets currentUser when logged in", async () => {
    axios.get.mockResolvedValue({ data: { user: USER } });
    const { result } = renderAuth();

    await waitFor(() => expect(result.current.authLoading).toBe(false));

    expect(result.current.currentUser).toEqual(USER);
  });

  test("currentUser is null when server returns no user", async () => {
    axios.get.mockResolvedValue({ data: {} });
    const { result } = renderAuth();

    await waitFor(() => expect(result.current.authLoading).toBe(false));

    expect(result.current.currentUser).toBeNull();
  });

  test("currentUser is null and loading stops when request fails (401)", async () => {
    axios.get.mockRejectedValue({ response: { status: 401 } });
    const { result } = renderAuth();

    await waitFor(() => expect(result.current.authLoading).toBe(false));

    expect(result.current.currentUser).toBeNull();
  });

  test("handles network error without crashing", async () => {
    axios.get.mockRejectedValue(new Error("Network Error"));
    const { result } = renderAuth();

    await waitFor(() => expect(result.current.authLoading).toBe(false));

    expect(result.current.currentUser).toBeNull();
  });
});

// ---------- refreshAuth ----------
describe("AuthContext - refreshAuth", () => {
  test("returns the user when logged in", async () => {
    axios.get.mockResolvedValue({ data: { user: USER } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.authLoading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.refreshAuth();
    });

    expect(returned).toEqual(USER);
  });

  test("returns null when not logged in", async () => {
    axios.get.mockResolvedValue({ data: { user: null } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.authLoading).toBe(false));

    let returned;
    await act(async () => {
      returned = await result.current.refreshAuth();
    });

    expect(returned).toBeNull();
  });

  test("returns null when the request fails", async () => {
    axios.get.mockResolvedValue({ data: { user: null } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.authLoading).toBe(false));

    axios.get.mockRejectedValueOnce(new Error("boom"));

    let returned;
    await act(async () => {
      returned = await result.current.refreshAuth();
    });

    expect(returned).toBeNull();
  });

  test("picks up a user who logged in after the first check", async () => {
    axios.get.mockResolvedValueOnce({ data: { user: null } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.authLoading).toBe(false));
    expect(result.current.currentUser).toBeNull();

    axios.get.mockResolvedValueOnce({ data: { user: USER } });
    await act(async () => {
      await result.current.refreshAuth();
    });

    expect(result.current.currentUser).toEqual(USER);
  });

  test("clears currentUser after the session expires", async () => {
    axios.get.mockResolvedValueOnce({ data: { user: USER } });
    const { result } = renderAuth();
    await waitFor(() => expect(result.current.currentUser).toEqual(USER));

    axios.get.mockRejectedValueOnce({ response: { status: 401 } });
    await act(async () => {
      await result.current.refreshAuth();
    });

    expect(result.current.currentUser).toBeNull();
  });

  test("refreshAuth keeps the same function between renders", async () => {
    axios.get.mockResolvedValue({ data: { user: USER } });
    const { result, rerender } = renderAuth();
    await waitFor(() => expect(result.current.authLoading).toBe(false));

    const first = result.current.refreshAuth;
    rerender();

    expect(result.current.refreshAuth).toBe(first);
    expect(axios.get).toHaveBeenCalledTimes(1);
  });
});