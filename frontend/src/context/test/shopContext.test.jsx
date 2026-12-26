import { renderHook, waitFor, act } from "@testing-library/react";
import { useContext } from "react";
import { vi } from "vitest";
import axios from "axios";
import ShopContext, { shopDataContext } from "../shopContext";
import { authDataContext } from "../authContext";

vi.mock("axios", () => ({ default: { get: vi.fn() } }));

const SERVER = "http://api.test";
const PRODUCTS = [
  { _id: "p1", name: "Black Shirt", price: 1000 },
  { _id: "p2", name: "Blue Cap", price: 500 },
];

// serverUrl badal kar rerender karne ke liye
let currentServerUrl = SERVER;

const wrapper = ({ children }) => (
  <authDataContext.Provider value={{ serverUrl: currentServerUrl }}>
    <ShopContext>{children}</ShopContext>
  </authDataContext.Provider>
);

const renderShop = () => renderHook(() => useContext(shopDataContext), { wrapper });

beforeEach(() => {
  vi.resetAllMocks();
  currentServerUrl = SERVER;
  vi.spyOn(console, "log").mockImplementation(() => {}); // catch block console.log karta hai
});

// ---------- Basics ----------
describe("ShopContext - basics", () => {
  test("exposes currency and delivery fee", async () => {
    axios.get.mockResolvedValue({ data: { products: [] } });
    const { result } = renderShop();

    expect(result.current.currency).toBe("PKR");
    expect(result.current.deliveryFee).toBe(40);
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test("exposes product, loading, error and helper functions", async () => {
    axios.get.mockResolvedValue({ data: { products: [] } });
    const { result } = renderShop();

    expect(result.current).toHaveProperty("product");
    expect(result.current).toHaveProperty("loading");
    expect(result.current).toHaveProperty("error");
    expect(typeof result.current.getProducts).toBe("function");
    expect(typeof result.current.setProduct).toBe("function");
    await waitFor(() => expect(result.current.loading).toBe(false));
  });

  test("renders children", async () => {
    axios.get.mockResolvedValue({ data: { products: [] } });
    const { result } = renderShop();
    expect(result.current).toBeDefined();
    await waitFor(() => expect(result.current.loading).toBe(false));
  });
});

// ---------- Fetching ----------
describe("ShopContext - fetching products", () => {
  test("starts in loading state with no products", () => {
    axios.get.mockReturnValue(new Promise(() => {}));
    const { result } = renderShop();

    expect(result.current.loading).toBe(true);
    expect(result.current.product).toEqual([]);
    expect(result.current.error).toBe("");
  });

  test("fetches from /api/product/list on mount", async () => {
    axios.get.mockResolvedValue({ data: { products: PRODUCTS } });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(axios.get).toHaveBeenCalledTimes(1);
    expect(axios.get).toHaveBeenCalledWith(`${SERVER}/api/product/list`);
  });

  test("reads products from data.products", async () => {
    axios.get.mockResolvedValue({ data: { products: PRODUCTS } });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.product).toEqual(PRODUCTS);
    expect(result.current.error).toBe("");
  });

  test("accepts a plain array response", async () => {
    axios.get.mockResolvedValue({ data: PRODUCTS });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.product).toEqual(PRODUCTS);
  });

  test("falls back to empty list when response is not an array", async () => {
    axios.get.mockResolvedValue({ data: { message: "ok" } });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.product).toEqual([]);
  });

  test("empty product list is fine", async () => {
    axios.get.mockResolvedValue({ data: { products: [] } });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.product).toEqual([]);
    expect(result.current.error).toBe("");
  });
});

// ---------- Errors ----------
describe("ShopContext - errors", () => {
  test("uses the server error message", async () => {
    axios.get.mockRejectedValue({
      response: { data: { message: "DB is down" } },
    });
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("DB is down");
    expect(result.current.product).toEqual([]);
  });

  test("falls back to error.message", async () => {
    axios.get.mockRejectedValue(new Error("Network Error"));
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("Network Error");
  });

  test("falls back to default message when nothing else is available", async () => {
    axios.get.mockRejectedValue({});
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(result.current.error).toBe("Failed to load products");
  });
});

// ---------- Missing serverUrl ----------
describe("ShopContext - without serverUrl", () => {
  test("does not call the API and stops loading when serverUrl is empty", async () => {
    currentServerUrl = "";
    const { result } = renderShop();

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(axios.get).not.toHaveBeenCalled();
    expect(result.current.product).toEqual([]);
  });

  test("works even without an auth provider", async () => {
    const { result } = renderHook(() => useContext(shopDataContext), {
      wrapper: ({ children }) => <ShopContext>{children}</ShopContext>,
    });

    await waitFor(() => expect(result.current.loading).toBe(false));

    expect(axios.get).not.toHaveBeenCalled();
    expect(result.current.product).toEqual([]);
  });

  test("getProducts does nothing when serverUrl is missing", async () => {
    currentServerUrl = "";
    const { result } = renderShop();
    await waitFor(() => expect(result.current.loading).toBe(false));

    await act(async () => {
      await result.current.getProducts();
    });

    expect(axios.get).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });
});

// ---------- Refetch and updates ----------
describe("ShopContext - refetch and updates", () => {
  test("getProducts reloads the list", async () => {
    axios.get.mockResolvedValueOnce({ data: { products: [PRODUCTS[0]] } });
    const { result } = renderShop();
    await waitFor(() => expect(result.current.product).toHaveLength(1));

    axios.get.mockResolvedValueOnce({ data: { products: PRODUCTS } });
    await act(async () => {
      await result.current.getProducts();
    });

    expect(result.current.product).toEqual(PRODUCTS);
    expect(axios.get).toHaveBeenCalledTimes(2);
  });

  test("getProducts shows loading while refetching", async () => {
    axios.get.mockResolvedValueOnce({ data: { products: PRODUCTS } });
    const { result } = renderShop();
    await waitFor(() => expect(result.current.loading).toBe(false));

    axios.get.mockReturnValueOnce(new Promise(() => {}));
    act(() => {
      result.current.getProducts();
    });

    await waitFor(() => expect(result.current.loading).toBe(true));
  });

  test("successful retry clears the previous error", async () => {
    axios.get.mockRejectedValueOnce(new Error("Network Error"));
    const { result } = renderShop();
    await waitFor(() => expect(result.current.error).toBe("Network Error"));

    axios.get.mockResolvedValueOnce({ data: { products: PRODUCTS } });
    await act(async () => {
      await result.current.getProducts();
    });

    expect(result.current.error).toBe("");
    expect(result.current.product).toEqual(PRODUCTS);
  });

  test("setProduct updates the list directly", async () => {
    axios.get.mockResolvedValue({ data: { products: PRODUCTS } });
    const { result } = renderShop();
    await waitFor(() => expect(result.current.loading).toBe(false));

    act(() => {
      result.current.setProduct([PRODUCTS[1]]);
    });

    expect(result.current.product).toEqual([PRODUCTS[1]]);
  });

  test("refetches when serverUrl changes", async () => {
    axios.get.mockResolvedValue({ data: { products: PRODUCTS } });
    const { result, rerender } = renderShop();
    await waitFor(() => expect(result.current.loading).toBe(false));

    currentServerUrl = "http://other.test";
    rerender();

    await waitFor(() => expect(axios.get).toHaveBeenCalledTimes(2));
    expect(axios.get).toHaveBeenLastCalledWith("http://other.test/api/product/list");
  });
});