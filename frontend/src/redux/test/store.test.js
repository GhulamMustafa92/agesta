import { vi } from "vitest";

// Har test ke liye fresh store chahiye, kyunke slice localStorage import ke waqt padhta hai
const loadStore = async () => {
  vi.resetModules();
  const { store } = await import("../store");
  const slice = await import("../cartSlice");
  return { store, ...slice };
};

const SHIRT = {
  id: "p1",
  name: "Black Shirt",
  price: 1000,
  image: "/shirt.jpg",
  size: "M",
  qty: 2,
};

const saved = () => JSON.parse(localStorage.getItem("cart"));

beforeEach(() => {
  localStorage.clear();
});

describe("store - setup", () => {
  test("has a cart slice that starts empty", async () => {
    const { store } = await loadStore();
    expect(store.getState().cart.items).toEqual([]);
  });

  test("does not write to localStorage before any action", async () => {
    await loadStore();
    expect(localStorage.getItem("cart")).toBeNull();
  });
});

describe("store - saves cart to localStorage", () => {
  test("saves items after addToCart", async () => {
    const { store, addToCart } = await loadStore();

    store.dispatch(addToCart(SHIRT));

    expect(saved()).toEqual([{ ...SHIRT, key: "p1-M" }]);
  });

  test("saves only the items array, not the whole slice", async () => {
    const { store, addToCart } = await loadStore();

    store.dispatch(addToCart(SHIRT));

    expect(Array.isArray(saved())).toBe(true);
  });

  test("updates storage when quantity changes", async () => {
    const { store, addToCart, updateQty } = await loadStore();

    store.dispatch(addToCart(SHIRT));
    store.dispatch(updateQty({ key: "p1-M", qty: 5 }));

    expect(saved()[0].qty).toBe(5);
  });

  test("updates storage when an item is removed", async () => {
    const { store, addToCart, removeFromCart } = await loadStore();

    store.dispatch(addToCart(SHIRT));
    store.dispatch(removeFromCart("p1-M"));

    expect(saved()).toEqual([]);
  });

  test("saves an empty array after clearCart", async () => {
    const { store, addToCart, clearCart } = await loadStore();

    store.dispatch(addToCart(SHIRT));
    store.dispatch(clearCart());

    expect(localStorage.getItem("cart")).toBe("[]");
  });

  test("storage always matches the store state", async () => {
    const { store, addToCart } = await loadStore();

    store.dispatch(addToCart(SHIRT));
    store.dispatch(addToCart({ ...SHIRT, size: "L" }));

    expect(saved()).toEqual(store.getState().cart.items);
  });
});

describe("store - cart survives a page refresh", () => {
  test("a new store loads what the old store saved", async () => {
    const first = await loadStore();
    first.store.dispatch(first.addToCart(SHIRT));

    // refresh: modules dobara load hote hain, localStorage wahi rehta hai
    const second = await loadStore();

    expect(second.store.getState().cart.items).toEqual([
      { ...SHIRT, key: "p1-M" },
    ]);
  });

  test("cleared cart stays empty after refresh", async () => {
    const first = await loadStore();
    first.store.dispatch(first.addToCart(SHIRT));
    first.store.dispatch(first.clearCart());

    const second = await loadStore();

    expect(second.store.getState().cart.items).toEqual([]);
  });
});