import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import AdminLogin from "../AdminLogin";
import { authDataContext } from "../../context/authContext";

const { mockRedirectToAdmin } = vi.hoisted(() => ({
  mockRedirectToAdmin: vi.fn(),
}));

vi.mock("axios", () => ({ default: { post: vi.fn() } }));
vi.mock("../../utils/adminNavigation", () => ({
  redirectToAdmin: mockRedirectToAdmin,
}));

const apiUrl = "http://api.test";

function renderAdminLogin() {
  return render(
    <MemoryRouter>
      <authDataContext.Provider value={{ serverUrl: apiUrl }}>
        <AdminLogin />
      </authDataContext.Provider>
    </MemoryRouter>,
  );
}

describe("Admin login page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("authenticates against the configured API and redirects to admin", async () => {
    axios.post.mockResolvedValue({ data: { message: "Admin Login successful" } });
    renderAdminLogin();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "secret123" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        `${apiUrl}/api/auth/adminlogin`,
        { email: "admin@example.com", password: "secret123" },
        { withCredentials: true },
      );
      expect(mockRedirectToAdmin).toHaveBeenCalledWith(
        import.meta.env.VITE_ADMIN_URL || "http://localhost:5174",
      );
    });
  });

  it("shows the API error and stays on the login page", async () => {
    axios.post.mockRejectedValue({
      response: { data: { message: "Invalid admin credentials" } },
    });
    renderAdminLogin();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "admin@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "wrong-password" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Log in" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid admin credentials",
    );
    expect(screen.getByRole("button", { name: "Log in" })).toBeEnabled();
  });
});
