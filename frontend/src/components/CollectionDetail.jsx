import React, { useContext, useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RefreshCw,
  Inbox,
  ZoomIn,
} from "lucide-react";
import { addToCart } from "../redux/cartSlice";
import { shopDataContext } from "../context/shopContext";

export default function CollectionDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product, loading, error, currency } = useContext(shopDataContext);

  const item = useMemo(
    () => product.find((p) => p._id === id),
    [product, id],
  );

  const images = useMemo(
    () =>
      item
        ? [item.image1, item.image2, item.image3, item.image4].filter(Boolean)
        : [],
    [item],
  );

  const sizes = useMemo(() => {
    if (!item?.size) return [];
    if (Array.isArray(item.size)) return item.size;
    try {
      return JSON.parse(item.size);
    } catch {
      return [];
    }
  }, [item]);

  const related = useMemo(() => {
    if (!item) return [];
    return product
      .filter((p) => p._id !== item._id && p.category === item.category)
      .slice(0, 4);
  }, [product, item]);

  const [activeImg, setActiveImg] = useState(0);
  const [size, setSize] = useState("");
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [added, setAdded] = useState(false);

  // Inner zoom state (mouse / touch position percentage)
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  // Product change hone par reset
  useEffect(() => {
    setActiveImg(0);
    setSize("");
    setQty(1);
    setSizeError(false);
    setAdded(false);
    setZoomed(false);
    setOrigin({ x: 50, y: 50 });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [id]);

  // Product load error ka toast
  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const updateZoomOrigin = (clientX, clientY, rect) => {
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    setOrigin({ x, y });
  };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    updateZoomOrigin(e.clientX, e.clientY, rect);
  };

  const handleTouchMove = (e) => {
    if (!e.touches?.[0]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateZoomOrigin(e.touches[0].clientX, e.touches[0].clientY, rect);
  };

  const handleAdd = () => {
    if (sizes.length > 0 && !size) {
      setSizeError(true);
      toast.error("Pehle size select karein");
      return;
    }
    setSizeError(false);

    try {
      dispatch(
        addToCart({
          id: item._id,
          name: item.name,
          price: Number(item.price),
          image: item.image1,
          size,
          qty,
        }),
      );
      toast.success(`${item.name} cart mein add ho gaya`, {
        description: size ? `Size: ${size} · Qty: ${qty}` : `Qty: ${qty}`,
        action: { label: "View Cart", onClick: () => navigate("/cart") },
      });
      setAdded(true);
      setTimeout(() => setAdded(false), 2000);
    } catch {
      toast.error("Cart mein add nahi ho saka, dobara try karein");
    }
  };

  /* Loading */
  if (loading || (product.length === 0 && !error)) {
    return (
      <main className="min-h-screen bg-[#F5F5F5] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl animate-pulse gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-black/5" />
          <div className="space-y-4">
            <div className="h-4 w-1/4 rounded bg-black/10" />
            <div className="h-8 w-3/4 rounded bg-black/10" />
            <div className="h-6 w-1/3 rounded bg-black/10" />
            <div className="h-24 w-full rounded bg-black/10" />
          </div>
        </div>
      </main>
    );
  }

  /* Error / Not found */
  if (error || !item) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4">
        <div className="flex max-w-md flex-col items-center rounded-2xl border border-black/10 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F5] text-red-600">
            <Inbox size={32} />
          </div>
          <h3 className="text-lg font-bold text-black">Product not found</h3>
          <p className="mt-1 text-sm font-light text-black/60">
            {error || "Ye product maujood nahi hai ya hata diya gaya hai."}
          </p>
          <Link
            to="/collection"
            className="mt-6 rounded-md border-2 border-red-600 bg-red-600 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white hover:text-red-600"
          >
            Back to Collection
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F5F5F5] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Breadcrumb */}
        <div className="mb-6 flex flex-wrap items-center gap-2 text-xs font-medium uppercase tracking-wider text-black/50">
          <Link
            to="/collection"
            className="inline-flex items-center gap-1.5 font-bold text-black transition hover:text-red-600"
          >
            <ArrowLeft size={14} /> Collection
          </Link>
          <span>/</span>
          <span>{item.category}</span>
          {item.subCategory && (
            <>
              <span>/</span>
              <span>{item.subCategory}</span>
            </>
          )}
        </div>

        {/* Main */}
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          {/* Gallery */}
          <div className="flex flex-col-reverse gap-4 sm:flex-row">
            <div className="flex gap-3 sm:flex-col">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition ${
                    activeImg === i
                      ? "border-red-600"
                      : "border-black/10 hover:border-black/40"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${item.name} ${i + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>

            {/* Inner Zoom Image Container */}
            <div
              onMouseEnter={() => setZoomed(true)}
              onMouseLeave={() => {
                setZoomed(false);
                setOrigin({ x: 50, y: 50 });
              }}
              onMouseMove={handleMouseMove}
              onTouchStart={(e) => {
                setZoomed(true);
                handleTouchMove(e);
              }}
              onTouchMove={handleTouchMove}
              onTouchEnd={() => setZoomed(false)}
              className="relative aspect-square w-full cursor-zoom-in overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm select-none"
            >
              <img
                src={images[activeImg]}
                alt={item.name}
                style={{
                  transformOrigin: `${origin.x}% ${origin.y}%`,
                  transform: zoomed ? "scale(1.85)" : "scale(1)",
                }}
                className="h-full w-full object-cover object-center transition-transform duration-200 ease-out will-change-transform"
              />

              {item.bestSeller && (
                <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-md bg-red-600 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                  Best Seller
                </span>
              )}

              <span className="pointer-events-none absolute bottom-3 right-3 z-10 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                <ZoomIn size={13} className="text-red-400" />
                {zoomed ? "Move cursor to pan" : "Hover to zoom"}
              </span>
            </div>
          </div>

          {/* Info */}
          <div className="rounded-2xl border border-black/10 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-4 h-1 w-14 rounded-full bg-red-600" />
            <p className="text-[11px] font-bold uppercase tracking-widest text-red-600">
              {item.category}
              {item.subCategory ? ` · ${item.subCategory}` : ""}
            </p>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-black sm:text-3xl lg:text-4xl">
              {item.name}
            </h1>

            <p className="mt-4 text-3xl font-extrabold text-black">
              {currency} {Number(item.price).toLocaleString()}
            </p>

            <p className="mt-5 text-sm leading-7 text-black/70">
              {item.description}
            </p>

            {/* Sizes */}
            {sizes.length > 0 && (
              <div className="mt-7">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-black">
                    Select Size
                  </h3>
                  {sizeError && (
                    <span className="text-xs font-semibold text-red-600">
                      Pehle size select karein
                    </span>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {sizes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setSize(s);
                        setSizeError(false);
                      }}
                      className={`h-11 min-w-12 rounded-lg border-2 px-4 text-sm font-bold transition ${
                        size === s
                          ? "border-red-600 bg-red-600 text-white"
                          : "border-black/15 bg-white text-black hover:border-red-600 hover:text-red-600"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity + Add */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <div className="inline-flex h-12 items-center justify-between rounded-lg border border-black/15 sm:w-36">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="flex h-full w-11 items-center justify-center text-black transition hover:text-red-600"
                >
                  <Minus size={16} />
                </button>
                <span className="text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  aria-label="Increase quantity"
                  className="flex h-full w-11 items-center justify-center text-black transition hover:text-red-600"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-red-600 px-8 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:bg-white hover:text-red-600"
              >
                <ShoppingBag size={18} />
                {added ? "Added to Cart" : "Add to Cart"}
              </button>
            </div>

            {/* Perks */}
            <div className="mt-8 grid gap-3 border-t border-black/10 pt-6 sm:grid-cols-3">
              {[
                { icon: Truck, text: "Fast Delivery" },
                { icon: ShieldCheck, text: "Secure Payment" },
                { icon: RefreshCw, text: "Easy Returns" },
              ].map(({ icon: Icon, text }) => (
                <div
                  key={text}
                  className="flex items-center gap-2.5 text-xs font-semibold text-black/70"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#F5F5F5] text-red-600">
                    <Icon size={16} />
                  </span>
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 h-1 w-14 rounded-full bg-red-600" />
              <h2 className="text-2xl font-extrabold tracking-tight text-black sm:text-3xl">
                Related <span className="text-red-600">Products</span>
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
              {related.map((r) => (
                <Link
                  key={r._id}
                  to={`/collection/${r._id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-600 hover:shadow-xl"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-[#F5F5F5]">
                    <img
                      src={r.image1}
                      alt={r.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-red-600">
                      {r.category}
                    </p>
                    <h3 className="mt-1 line-clamp-1 text-sm font-bold text-black transition-colors group-hover:text-red-600">
                      {r.name}
                    </h3>
                    <p className="mt-2 text-sm font-extrabold text-black">
                      {currency} {Number(r.price).toLocaleString()}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}