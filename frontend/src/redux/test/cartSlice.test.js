import { vi } from "vitest";
import reducer, {
  addToCart,
  updateQty,
  removeFromCart,
  clearCart,
} from "../cartSlice";

const SHIRT = {
  id: "p1",
  name: "Black Shirt",
  price: 1000,
  image: "/shirt.jpg",
  size: "M",
  qty: 2,
};

const CAP = {
  id: "p2",
  name: "Blue Cap",
  price: 500,
  image: "/cap.jpg",
  size: "",
  qty: 1,
};

const emptyState = { items: [] };

// ---------- Initial state (localStorage se load hota hai) ----------
describe("cartSlice - initial state", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetModules();
  });

  const loadFresh = async () => (await import("../cartSlice")).default;

  test("starts empty when localStorage has no cart", async () => {
    const fresh = await loadFresh();
    expect(fresh(undefined, { type: "@@INIT" })).toEqual({ items: [] });
  });

  test("loads saved cart from localStorage", async () => {
    const saved = [{ ...SHIRT, key: "p1-M" }];
    localStorage.setItem("cart", JSON.stringify(saved));

    const fresh = await loadFresh();
    expect(fresh(undefined, { type: "@@INIT" })).toEqual({ items: saved });
  });

  test("falls back to empty cart when saved JSON is invalid", async () => {
    localStorage.setItem("cart", "{not-valid-json");

    const fresh = await loadFresh();
    expect(fresh(undefined, { type: "@@INIT" })).toEqual({ items: [] });
  });

  test("falls back to empty cart when saved value is the string null", async () => {
    localStorage.setItem("cart", "null");

    const fresh = await loadFresh();
    expect(fresh(undefined, { type: "@@INIT" })).toEqual({ items: [] });
  });
});

// ---------- addToCart ----------
describe("cartSlice - addToCart", () => {
  test("adds a new item with key = id-size", () => {
    const state = reducer(emptyState, addToCart(SHIRT));

    expect(state.items).toHaveLength(1);
    expect(state.items[0]).toEqual({ ...SHIRT, key: "p1-M" });
  });

  test("same product and same size merges quantity", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart({ ...SHIRT, qty: 3 }));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(5);
  });

  test("same product with different size is a separate item", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart({ ...SHIRT, size: "L" }));

    expect(state.items).toHaveLength(2);
    expect(state.items.map((i) => i.key)).toEqual(["p1-M", "p1-L"]);
  });

  test("different products are separate items", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart(CAP));

    expect(state.items).toHaveLength(2);
  });

  test("product without size gets key with empty size", () => {
    const state = reducer(emptyState, addToCart(CAP));
    expect(state.items[0].key).toBe("p2-");
  });

  test("adding a no-size product twice merges it", () => {
    let state = reducer(emptyState, addToCart(CAP));
    state = reducer(state, addToCart(CAP));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].qty).toBe(2);
  });

  test("does not mutate the previous state", () => {
    const before = { items: [{ ...SHIRT, key: "p1-M" }] };
    const snapshot = JSON.parse(JSON.stringify(before));

    reducer(before, addToCart(SHIRT));

    expect(before).toEqual(snapshot);
  });
});

// ---------- updateQty ----------
describe("cartSlice - updateQty", () => {
  const withShirt = () => reducer(emptyState, addToCart(SHIRT));

  test("sets the quantity of the matching item", () => {
    const state = reducer(withShirt(), updateQty({ key: "p1-M", qty: 7 }));
    expect(state.items[0].qty).toBe(7);
  });

  test("quantity never goes below 1 (zero)", () => {
    const state = reducer(withShirt(), updateQty({ key: "p1-M", qty: 0 }));
    expect(state.items[0].qty).toBe(1);
  });

  test("quantity never goes below 1 (negative)", () => {
    const state = reducer(withShirt(), updateQty({ key: "p1-M", qty: -5 }));
    expect(state.items[0].qty).toBe(1);
  });

  test("unknown key leaves cart unchanged", () => {
    const before = withShirt();
    const state = reducer(before, updateQty({ key: "nope", qty: 9 }));
    expect(state.items).toEqual(before.items);
  });

  test("only updates the targeted item", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart(CAP));
    state = reducer(state, updateQty({ key: "p2-", qty: 4 }));

    expect(state.items.find((i) => i.key === "p1-M").qty).toBe(2);
    expect(state.items.find((i) => i.key === "p2-").qty).toBe(4);
  });
});

// ---------- removeFromCart ----------
describe("cartSlice - removeFromCart", () => {
  const withTwo = () =>
    reducer(reducer(emptyState, addToCart(SHIRT)), addToCart(CAP));

  test("removes only the item with that key", () => {
    const state = reducer(withTwo(), removeFromCart("p1-M"));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].key).toBe("p2-");
  });

  test("removing one size keeps the other size of same product", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart({ ...SHIRT, size: "L" }));
    state = reducer(state, removeFromCart("p1-M"));

    expect(state.items).toHaveLength(1);
    expect(state.items[0].key).toBe("p1-L");
  });

  test("unknown key leaves cart unchanged", () => {
    const before = withTwo();
    const state = reducer(before, removeFromCart("nope"));
    expect(state.items).toHaveLength(2);
  });

  test("removing the last item leaves an empty cart", () => {
    const state = reducer(
      reducer(emptyState, addToCart(CAP)),
      removeFromCart("p2-"),
    );
    expect(state.items).toEqual([]);
  });
});

// ---------- clearCart ----------
describe("cartSlice - clearCart", () => {
  test("removes every item", () => {
    let state = reducer(emptyState, addToCart(SHIRT));
    state = reducer(state, addToCart(CAP));
    state = reducer(state, clearCart());

    expect(state.items).toEqual([]);
  });

  test("works on an already empty cart", () => {
    expect(reducer(emptyState, clearCart()).items).toEqual([]);
  });
});