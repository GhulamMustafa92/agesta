import { render, screen, within, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { vi } from "vitest";
import CollectionDetail from "../CollectionDetail";
import { shopDataContext } from "../../context/shopContext";
const addToCart = (payload) => ({ type: "cart/addToCart", payload });
// ---------- Mocks ----------
const mocks = vi.hoisted(() => ({
  dispatch: vi.fn(),
  navigate: vi.fn(),
  toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock("react-redux", () => ({
  useDispatch: () => mocks.dispatch,
}));

vi.mock("../../redux/cartSlice", () => ({
  addToCart: (payload) => ({ type: "cart/addToCart", payload }),
}));

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => mocks.navigate,
}));

vi.mock("sonner", () => ({ toast: mocks.toast }));

// ---------- Test data ----------
const makeProduct = (n, extra = {}) => ({
  _id: `x${n}`,
  name: `Extra ${n}`,
  category: "Men",
  subCategory: "Topwear",
  price: 100 + n,
  image1: `/x${n}.jpg`,
  ...extra,
});

const P1 = {
  _id: "p1",
  name: "Black Shirt",
  category: "Men",
  subCategory: "Topwear",
  price: 1500,
  description: "Soft cotton shirt",
  bestSeller: true,
  size: '["S","M","L"]', // JSON string
  image1: "/a.jpg",
  image2: "/b.jpg",
  image3: "/c.jpg",
};
const P2 = {
  _id: "p2",
  name: "Blue Cap",
  category: "Men",
  price: 800,
  description: "A cap",
  image1: "/cap.jpg",
};
const P3 = {
  _id: "p3",
  name: "Red Dress",
  category: "Women",
  price: 2000,
  description: "A dress",
  size: ["S", "M"], // array
  image1: "/dress.jpg",
};

const PRODUCTS = [P1, P2, P3, makeProduct(4), makeProduct(5), makeProduct(6), makeProduct(7)];

const renderAt = (id, ctx = {}) =>
  render(
    <MemoryRouter initialEntries={[`/collection/${id}`]}>
      <shopDataContext.Provider
        value={{ product: PRODUCTS, loading: false, error: "", currency: "PKR", ...ctx }}
      >
        <Routes>
          <Route path="/collection/:id" element={<CollectionDetail />} />
        </Routes>
      </shopDataContext.Provider>
    </MemoryRouter>,
  );

const addBtn = () => screen.getByRole("button", { name: "Add to Cart" });

beforeEach(() => {
  vi.clearAllMocks();
  window.scrollTo = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
});

// ---------- Tests ----------
describe("CollectionDetail - states", () => {
  test("shows skeleton while loading", () => {
    const { container } = renderAt("p1", { loading: true });

    expect(container.querySelector("div.animate-pulse")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1 })).not.toBeInTheDocument();
  });

  test("shows skeleton when product list is empty and no error", () => {
    const { container } = renderAt("p1", { product: [] });
    expect(container.querySelector("div.animate-pulse")).toBeInTheDocument();
  });

  test("shows Product not found for unknown id", () => {
    renderAt("does-not-exist");

    expect(screen.getByText("Product not found")).toBeInTheDocument();
    expect(screen.getByText(/maujood nahi hai/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /back to collection/i }),
    ).toHaveAttribute("href", "/collection");
  });

  test("shows error message and error toast", () => {
    renderAt("p1", { error: "Server down" });

    expect(screen.getByText("Product not found")).toBeInTheDocument();
    expect(screen.getByText("Server down")).toBeInTheDocument();
    expect(mocks.toast.error).toHaveBeenCalledWith("Server down");
  });
});

describe("CollectionDetail - product info", () => {
  test("renders name, price, description and badge", () => {
    renderAt("p1");

    expect(
      screen.getByRole("heading", { level: 1, name: "Black Shirt" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/PKR\s*1,?500/)).toBeInTheDocument();
    expect(screen.getByText("Soft cotton shirt")).toBeInTheDocument();
    expect(screen.getByText("Best Seller")).toBeInTheDocument();
  });

  test("hides Best Seller badge for normal products", () => {
    renderAt("p2");
    expect(screen.queryByText("Best Seller")).not.toBeInTheDocument();
  });

  test("breadcrumb shows category and sub category", () => {
    renderAt("p1");

    const crumb = screen.getByRole("link", { name: /^collection$/i }).parentElement;
    expect(crumb).toHaveTextContent("Men");
    expect(crumb).toHaveTextContent("Topwear");
  });

  test("breadcrumb skips sub category when missing", () => {
    renderAt("p2");

    const crumb = screen.getByRole("link", { name: /^collection$/i }).parentElement;
    expect(crumb).toHaveTextContent("Men");
    expect(crumb).not.toHaveTextContent("Topwear");
  });

  test("renders perks", () => {
    renderAt("p1");

    expect(screen.getByText("Fast Delivery")).toBeInTheDocument();
    expect(screen.getByText("Secure Payment")).toBeInTheDocument();
    expect(screen.getByText("Easy Returns")).toBeInTheDocument();
  });
});

describe("CollectionDetail - gallery", () => {
  test("renders only existing images as thumbnails", () => {
    renderAt("p1");

    expect(screen.getAllByRole("button", { name: /view image/i })).toHaveLength(3);
    expect(screen.getByAltText("Black Shirt")).toHaveAttribute("src", "/a.jpg");
  });

  test("clicking a thumbnail changes the main image", async () => {
    renderAt("p1");

    await userEvent.click(screen.getByRole("button", { name: "View image 2" }));
    expect(screen.getByAltText("Black Shirt")).toHaveAttribute("src", "/b.jpg");
  });

  test("hover zooms the image and shows pan hint", async () => {
    renderAt("p1");

    const img = screen.getByAltText("Black Shirt");
    expect(screen.getByText("Hover to zoom")).toBeInTheDocument();

    await userEvent.hover(img);
    expect(screen.getByText("Move cursor to pan")).toBeInTheDocument();
    expect(img.getAttribute("style")).toContain("scale(1.85)");

    await userEvent.unhover(img);
    expect(screen.getByText("Hover to zoom")).toBeInTheDocument();
    expect(img.getAttribute("style")).toContain("scale(1)");
  });

  test("mouse move updates zoom origin", () => {
    renderAt("p1");

    const img = screen.getByAltText("Black Shirt");
    const box = img.parentElement;
    box.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200 });

    fireEvent.mouseMove(box, { clientX: 100, clientY: 50 });
    expect(img.getAttribute("style")).toContain("50% 25%");
  });
});

describe("CollectionDetail - sizes", () => {
  test("parses sizes from a JSON string", () => {
    renderAt("p1");

    expect(screen.getByText("Select Size")).toBeInTheDocument();
    ["S", "M", "L"].forEach((s) =>
      expect(screen.getByRole("button", { name: s })).toBeInTheDocument(),
    );
  });

  test("accepts sizes as an array", () => {
    renderAt("p3");

    expect(screen.getByRole("button", { name: "S" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "M" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "L" })).not.toBeInTheDocument();
  });

  test("hides size section when product has no size", () => {
    renderAt("p2");
    expect(screen.queryByText("Select Size")).not.toBeInTheDocument();
  });

  test("ignores invalid size JSON", () => {
    renderAt("bad", {
      product: [{ ...P2, _id: "bad", size: "not-json" }],
    });
    expect(screen.queryByText("Select Size")).not.toBeInTheDocument();
  });

  test("selected size is highlighted", async () => {
    renderAt("p1");

    await userEvent.click(screen.getByRole("button", { name: "M" }));
    expect(screen.getByRole("button", { name: "M" })).toHaveClass("bg-red-600");
    expect(screen.getByRole("button", { name: "S" })).not.toHaveClass("bg-red-600");
  });
});

describe("CollectionDetail - quantity", () => {
  test("increases and decreases quantity", async () => {
    renderAt("p2");

    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(screen.getByText("3")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /decrease quantity/i }));
    expect(screen.getByText("2")).toBeInTheDocument();
  });

  test("quantity never goes below 1", async () => {
    renderAt("p2");

    await userEvent.click(screen.getByRole("button", { name: /decrease quantity/i }));
    expect(screen.getByText("1")).toBeInTheDocument();
  });
});

describe("CollectionDetail - add to cart", () => {
  test("requires size when product has sizes", async () => {
    renderAt("p1");

    await userEvent.click(addBtn());

    expect(mocks.dispatch).not.toHaveBeenCalled();
    expect(mocks.toast.error).toHaveBeenCalledWith("Pehle size select karein");
    expect(screen.getByText("Pehle size select karein")).toBeInTheDocument();
  });

  test("size error disappears after selecting a size", async () => {
    renderAt("p1");

    await userEvent.click(addBtn());
    await userEvent.click(screen.getByRole("button", { name: "M" }));

    expect(screen.queryByText("Pehle size select karein")).not.toBeInTheDocument();
  });

  test("dispatches addToCart with size and quantity", async () => {
    renderAt("p1");

    await userEvent.click(screen.getByRole("button", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    await userEvent.click(addBtn());

    expect(mocks.dispatch).toHaveBeenCalledWith(
      addToCart({
        id: "p1",
        name: "Black Shirt",
        price: 1500,
        image: "/a.jpg",
        size: "M",
        qty: 2,
      }),
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      expect.stringContaining("Black Shirt"),
      expect.objectContaining({ description: "Size: M · Qty: 2" }),
    );
  });

  test("product without sizes adds with empty size", async () => {
    renderAt("p2");

    await userEvent.click(addBtn());

    expect(mocks.dispatch).toHaveBeenCalledWith(
      addToCart({
        id: "p2",
        name: "Blue Cap",
        price: 800,
        image: "/cap.jpg",
        size: "",
        qty: 1,
      }),
    );
    expect(mocks.toast.success).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ description: "Qty: 1" }),
    );
  });

  test("toast View Cart action navigates to /cart", async () => {
    renderAt("p2");

    await userEvent.click(addBtn());

    const options = mocks.toast.success.mock.calls[0][1];
    options.action.onClick();
    expect(mocks.navigate).toHaveBeenCalledWith("/cart");
  });

  test("button shows Added to Cart then goes back after 2 seconds", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderAt("p2");

    await userEvent.click(addBtn());
    expect(screen.getByRole("button", { name: "Added to Cart" })).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2100);
    });
    expect(screen.getByRole("button", { name: "Add to Cart" })).toBeInTheDocument();
  });

  test("shows error toast when dispatch fails", async () => {
    mocks.dispatch.mockImplementationOnce(() => {
      throw new Error("fail");
    });
    renderAt("p2");

    await userEvent.click(addBtn());

    expect(mocks.toast.error).toHaveBeenCalledWith(
      "Cart mein add nahi ho saka, dobara try karein",
    );
    expect(mocks.toast.success).not.toHaveBeenCalled();
  });
});

describe("CollectionDetail - related products", () => {
  const relatedSection = () =>
    screen.getByRole("heading", { name: /related products/i }).closest("section");

  test("shows max 4 products from the same category, excluding current", () => {
    renderAt("p1");

    const links = within(relatedSection()).getAllByRole("link");
    expect(links).toHaveLength(4);
    expect(within(relatedSection()).queryByText("Black Shirt")).not.toBeInTheDocument();
    expect(within(relatedSection()).queryByText("Red Dress")).not.toBeInTheDocument();
  });

  test("related card shows price and links to detail page", () => {
    renderAt("p1");

    const link = within(relatedSection()).getByRole("link", { name: /blue cap/i });
    expect(link).toHaveAttribute("href", "/collection/p2");
    expect(within(link).getByText(/PKR\s*800/)).toBeInTheDocument();
  });

  test("hides related section when no same-category products exist", () => {
    renderAt("p3");
    expect(
      screen.queryByRole("heading", { name: /related products/i }),
    ).not.toBeInTheDocument();
  });

  test("clicking a related product opens it and resets state", async () => {
    renderAt("p1");

    await userEvent.click(screen.getByRole("button", { name: "M" }));
    await userEvent.click(screen.getByRole("button", { name: /increase quantity/i }));
    expect(screen.getByText("2")).toBeInTheDocument();

    await userEvent.click(
      within(relatedSection()).getByRole("link", { name: /blue cap/i }),
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Blue Cap" }),
    ).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: "smooth" });
  });
});

describe("CollectionDetail - scroll", () => {
  test("scrolls to top on load", () => {
    renderAt("p1");
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });
});