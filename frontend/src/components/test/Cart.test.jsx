import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import axios from "axios";
import Cart from "../Cart";
import { shopDataContext } from "../../context/shopContext";
import { authDataContext } from "../../context/authContext";
const clearCart = () => ({ type: "cart/clearCart", payload: undefined });
const removeFromCart = (payload) => ({ type: "cart/removeFromCart", payload });
const updateQty = (payload) => ({ type: "cart/updateQty", payload });
// ---------- Mocks ----------
const mocks = vi.hoisted(() => ({
  dispatch: vi.fn(),
  navigate: vi.fn(),
  items: [],
}));

vi.mock("react-redux", () => ({
  useDispatch: () => mocks.dispatch,
  useSelector: (selector) => selector({ cart: { items: mocks.items } }),
}));

vi.mock("../../redux/cartSlice", () => ({
  clearCart: () => ({ type: "cart/clearCart", payload: undefined }),
  removeFromCart: (payload) => ({ type: "cart/removeFromCart", payload }),
  updateQty: (payload) => ({ type: "cart/updateQty", payload }),
}));

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mocks.navigate,
}));

vi.mock("axios", () => ({ default: { post: vi.fn() } }));

// ---------- Test data ----------
const ITEM_1 = {
  key: "k1",
  id: "p1",
  name: "Black Shirt",
  price: 1000,
  qty: 2,
  size: "M",
  image: "/shirt.jpg",
};
const ITEM_2 = {
  key: "k2",
  id: "p2",
  name: "Blue Cap",
  price: 500,
  qty: 1,
  size: "",
  image: "/cap.jpg",
};

const renderCart = ({ auth = {}, items = [ITEM_1, ITEM_2] } = {}) => {
  mocks.items = items;
  const authValue = {
    serverUrl: "http://api.test",
    authLoading: false,
    refreshAuth: vi.fn().mockResolvedValue({ id: "u1" }),
    ...auth,
  };

  render(
    <MemoryRouter>
      <shopDataContext.Provider value={{ currency: "Rs", deliveryFee: 200 }}>
        <authDataContext.Provider value={authValue}>
          <Cart />
        </authDataContext.Provider>
      </shopDataContext.Provider>
    </MemoryRouter>,
  );

  return authValue;
};

const fillForm = async () => {
  await userEvent.type(screen.getByPlaceholderText("Full name"), "Ali Raza");
  await userEvent.type(screen.getByPlaceholderText("Phone number"), "03001234567");
  await userEvent.type(
    screen.getByPlaceholderText("Delivery address"),
    "House 1, Lahore",
  );
};

beforeEach(() => {
  vi.clearAllMocks();
});

// ---------- Tests ----------
describe("Cart - empty state", () => {
  test("shows empty message and shop link", () => {
    renderCart({ items: [] });

    expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /shop now/i })).toHaveAttribute(
      "href",
      "/collection",
    );
  });
});

describe("Cart - items and totals", () => {
  test("renders items with name, size and image link", () => {
    renderCart();

    expect(screen.getByText("Black Shirt")).toBeInTheDocument();
    expect(screen.getByText("Blue Cap")).toBeInTheDocument();
    expect(screen.getByText("M")).toBeInTheDocument();
    expect(screen.getByAltText("Black Shirt").closest("a")).toHaveAttribute(
      "href",
      "/collection/p1",
    );
  });

  test("shows plural item count", () => {
    renderCart();
    expect(screen.getByText("2 items in your cart")).toBeInTheDocument();
  });

  test("shows singular item count", () => {
    renderCart({ items: [ITEM_2] });
    expect(screen.getByText("1 item in your cart")).toBeInTheDocument();
  });

  test("calculates subtotal, delivery and total correctly", () => {
    renderCart();

    // subtotal = 1000*2 + 500*1 = 2500, delivery = 200, total = 2700
    expect(screen.getByText(/Rs\s*2,?500$/)).toBeInTheDocument();
    expect(screen.getByText("Rs 200")).toBeInTheDocument();
    expect(screen.getByText(/Rs\s*2,?700$/)).toBeInTheDocument();
  });
});

describe("Cart - cart actions", () => {
  test("plus button increases quantity", async () => {
    renderCart({ items: [ITEM_1] });
    await userEvent.click(
      screen.getByRole("button", { name: /increase quantity/i }),
    );
    expect(mocks.dispatch).toHaveBeenCalledWith(
      updateQty({ key: "k1", qty: 3 }),
    );
  });

  test("minus button decreases quantity", async () => {
    renderCart({ items: [ITEM_1] });
    await userEvent.click(
      screen.getByRole("button", { name: /decrease quantity/i }),
    );
    expect(mocks.dispatch).toHaveBeenCalledWith(
      updateQty({ key: "k1", qty: 1 }),
    );
  });

  test("remove button removes that item", async () => {
    renderCart();
    await userEvent.click(
      screen.getByRole("button", { name: /remove black shirt/i }),
    );
    expect(mocks.dispatch).toHaveBeenCalledWith(removeFromCart("k1"));
  });

  test("clear cart button clears everything", async () => {
    renderCart();
    await userEvent.click(screen.getByRole("button", { name: /clear cart/i }));
    expect(mocks.dispatch).toHaveBeenCalledWith(clearCart());
  });
});

describe("Cart - place order", () => {
  test("shows wait message while auth is loading", async () => {
    const auth = renderCart({ auth: { authLoading: true } });

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/please wait/i);
    expect(auth.refreshAuth).not.toHaveBeenCalled();
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("redirects to /contact when user is not logged in", async () => {
    renderCart({
      auth: { refreshAuth: vi.fn().mockResolvedValue(null) },
    });

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(mocks.navigate).toHaveBeenCalledWith("/contact", {
      state: { loginRequired: true },
    });
    expect(screen.getByRole("alert")).toHaveTextContent(/login zaroori hai/i);
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("shows error when form fields are empty", async () => {
    renderCart();

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sari details bharein",
    );
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("shows error when only some fields are filled", async () => {
    renderCart();
    await userEvent.type(screen.getByPlaceholderText("Full name"), "Ali Raza");

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Sari details bharein",
    );
    expect(axios.post).not.toHaveBeenCalled();
  });

  test("places order, clears cart and shows success screen", async () => {
    axios.post.mockResolvedValueOnce({ data: {} });
    renderCart();
    await fillForm();

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(axios.post).toHaveBeenCalledWith(
      "http://api.test/api/order/place",
      {
        customer: {
          name: "Ali Raza",
          phone: "03001234567",
          address: "House 1, Lahore",
        },
        items: [
          { id: "p1", size: "M", qty: 2 },
          { id: "p2", size: "", qty: 1 },
        ],
        amount: 2700,
      },
      { withCredentials: true },
    );
    expect(mocks.dispatch).toHaveBeenCalledWith(clearCart());
    expect(await screen.findByText("Order Placed!")).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /continue shopping/i }),
    ).toHaveAttribute("href", "/collection");
  });

  test("shows server error message when order fails", async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: "Out of stock" } },
    });
    renderCart();
    await fillForm();

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Out of stock");
    expect(mocks.dispatch).not.toHaveBeenCalledWith(clearCart());
    expect(screen.queryByText("Order Placed!")).not.toBeInTheDocument();
  });

  test("button is disabled and shows Placing... while request is pending", async () => {
    axios.post.mockReturnValueOnce(new Promise(() => {})); // kabhi resolve nahi hoga
    renderCart();
    await fillForm();

    await userEvent.click(screen.getByRole("button", { name: /place order/i }));

    const btn = await screen.findByRole("button", { name: /placing/i });
    expect(btn).toBeDisabled();
  });
});