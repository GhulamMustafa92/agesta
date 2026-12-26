import { createSlice } from "@reduxjs/toolkit";

const saved = (() => {
  try {
    return JSON.parse(localStorage.getItem("cart")) || [];
  } catch {
    return [];
  }
})();

const cartSlice = createSlice({
  name: "cart",
  initialState: { items: saved },
  reducers: {
    addToCart: (state, { payload }) => {
      const key = `${payload.id}-${payload.size}`;
      const found = state.items.find((i) => i.key === key);
      if (found) found.qty += payload.qty;
      else state.items.push({ ...payload, key });
    },
    updateQty: (state, { payload }) => {
      const item = state.items.find((i) => i.key === payload.key);
      if (item) item.qty = Math.max(1, payload.qty);
    },
    removeFromCart: (state, { payload }) => {
      state.items = state.items.filter((i) => i.key !== payload);
    },
    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { addToCart, updateQty, removeFromCart, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;