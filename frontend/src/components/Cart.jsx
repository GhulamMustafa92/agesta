import React, { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Minus, Plus, Trash2, ShoppingBag, CheckCircle } from "lucide-react";
import { shopDataContext } from "../context/shopContext";
import { authDataContext } from "../context/authContext";
import { clearCart, removeFromCart, updateQty } from "../redux/cartSlice";

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((s) => s.cart.items);
  const { currency, deliveryFee } = useContext(shopDataContext);
  const { serverUrl, authLoading, refreshAuth } = useContext(authDataContext);

  const [form, setForm] = useState({ name: "", phone: "", address: "" });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const total = subtotal + deliveryFee;

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();

    if (authLoading) {
      setError("Please wait while your login status is checked.");
      return;
    }

    const user = await refreshAuth();
    if (!user) {
      setError("Order place karne se pehle login zaroori hai.");
      navigate("/contact", { state: { loginRequired: true } });
      return;
    }

    if (!form.name.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Sari details bharein");
      return;
    }
    try {
      setPlacing(true);
      setError("");
      await axios.post(
        `${serverUrl}/api/order/place`,
        {
          customer: form,
          items: items.map(({ id, size, qty }) => ({ id, size, qty })),
          amount: total,
        },
        { withCredentials: true },
      );
      dispatch(clearCart());
      setDone(true);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Order are not place",
      );
    } finally {
      setPlacing(false);
    }
  };

  const inputClass =
    "h-11 w-full rounded-lg border border-black/15 bg-white px-3 text-sm text-black outline-none transition placeholder:text-black/40 focus:border-red-600 focus:ring-4 focus:ring-red-600/10";

  const primaryBtn =
    "rounded-md border-2 border-red-600 bg-red-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-red-600";

  /* Order placed */
  if (done) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4">
        <div className="flex max-w-md flex-col items-center rounded-2xl border border-black/10 bg-white px-6 py-16 text-center shadow-sm">
          <CheckCircle size={48} className="text-red-600" />
          <h2 className="mt-4 text-xl font-extrabold">Order Placed!</h2>
          <p className="mt-1 text-sm font-light text-black/60">
            Shukriya, jald hi aap se rabta kiya jayega.
          </p>
          <Link to="/collection" className={`mt-6 ${primaryBtn}`}>
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  /* Empty cart */
  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4">
        <div className="flex max-w-md flex-col items-center rounded-2xl border border-black/10 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F5] text-red-600">
            <ShoppingBag size={32} />
          </div>
          <h3 className="text-lg font-bold text-black">Your cart is empty</h3>
          <p className="mt-1 text-sm font-light text-black/60">
            Collection se apni pasand ki cheez add karein.
          </p>
          <Link to="/collection" className={`mt-6 ${primaryBtn}`}>
            Shop Now
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <div className="mb-3 h-1 w-14 rounded-full bg-red-600" />
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            Your <span className="text-red-600">Cart</span>
          </h1>
          <p className="mt-2 text-sm font-light text-black/60">
            {items.length} item{items.length > 1 ? "s" : ""} in your cart
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          {/* Items */}
          <div className="space-y-4">
            {items.map((i) => (
              <div
                key={i.key}
                className="flex gap-4 rounded-2xl border border-black/10 bg-white p-4 shadow-sm"
              >
                <Link to={`/collection/${i.id}`} className="shrink-0">
                  <img
                    src={i.image}
                    alt={i.name}
                    className="h-24 w-24 rounded-xl object-cover sm:h-28 sm:w-28"
                  />
                </Link>

                <div className="flex flex-1 flex-col justify-between">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-black sm:text-base">
                        {i.name}
                      </h3>
                      {i.size && (
                        <p className="mt-1 text-xs font-medium text-black/60">
                          Size: <span className="font-bold text-black">{i.size}</span>
                        </p>
                      )}
                      <p className="mt-1 text-xs text-black/60">
                        {currency} {i.price.toLocaleString()} each
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dispatch(removeFromCart(i.key))}
                      aria-label={`Remove ${i.name}`}
                      className="text-black/40 transition hover:text-red-600"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex h-9 items-center rounded-lg border border-black/15">
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(updateQty({ key: i.key, qty: i.qty - 1 }))
                        }
                        aria-label="Decrease quantity"
                        className="flex h-full w-9 items-center justify-center transition hover:text-red-600"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold">
                        {i.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch(updateQty({ key: i.key, qty: i.qty + 1 }))
                        }
                        aria-label="Increase quantity"
                        className="flex h-full w-9 items-center justify-center transition hover:text-red-600"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <p className="text-sm font-extrabold text-black">
                      {currency} {(i.price * i.qty).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={() => dispatch(clearCart())}
              className="text-xs font-bold uppercase tracking-wider text-black/50 transition hover:text-red-600"
            >
              Clear Cart
            </button>
          </div>

          {/* Summary + Place order */}
          <form
            onSubmit={placeOrder}
            className="h-fit space-y-4 rounded-2xl border border-black/10 bg-white p-6 shadow-sm lg:sticky lg:top-24"
          >
            <div className="h-1 w-10 rounded-full bg-red-600" />
            <h2 className="text-lg font-extrabold">Order Summary</h2>

            <input
              name="name"
              value={form.name}
              onChange={onChange}
              placeholder="Full name"
              className={inputClass}
            />
            <input
              name="phone"
              value={form.phone}
              onChange={onChange}
              placeholder="Phone number"
              className={inputClass}
            />
            <textarea
              name="address"
              value={form.address}
              onChange={onChange}
              placeholder="Delivery address"
              rows={3}
              className="w-full rounded-lg border border-black/15 bg-white p-3 text-sm text-black outline-none transition placeholder:text-black/40 focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
            />

            <div className="space-y-2 border-t border-black/10 pt-4 text-sm">
              <div className="flex justify-between text-black/70">
                <span>Subtotal</span>
                <span>
                  {currency} {subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-black/70">
                <span>Delivery</span>
                <span>
                  {currency} {deliveryFee}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-black/10 pt-3">
                <span className="text-xs font-bold uppercase tracking-widest text-black/60">
                  Total
                </span>
                <span className="text-2xl font-extrabold">
                  {currency} {total.toLocaleString()}
                </span>
              </div>
            </div>

            {error && (
              <p className="text-xs font-semibold text-red-600" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={placing}
              className="h-12 w-full rounded-lg border-2 border-red-600 bg-red-600 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:bg-white hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {placing ? "Placing..." : "Place Order"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}