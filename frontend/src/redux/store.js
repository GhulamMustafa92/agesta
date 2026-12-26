import { configureStore } from "@reduxjs/toolkit";
import cartReducer from "./cartSlice";

export const store = configureStore({ reducer: { cart: cartReducer } });

// refresh par cart bacha rahe
store.subscribe(() => {
  localStorage.setItem("cart", JSON.stringify(store.getState().cart.items));
}); 