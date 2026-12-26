import React, { useContext, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, SlidersHorizontal, X, Inbox, Sparkles } from "lucide-react";
import { shopDataContext } from "../context/shopContext";

export default function Collection() {
  const { product = [], loading, error, currency = "PKR" } = useContext(shopDataContext);

  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);
  const [sort, setSort] = useState("relevant");
  const [showFilters, setShowFilters] = useState(false);

  const categoryOptions = useMemo(
    () => [...new Set(product.map((p) => p.category).filter(Boolean))],
    [product]
  );
  const subCategoryOptions = useMemo(
    () => [...new Set(product.map((p) => p.subCategory).filter(Boolean))],
    [product]
  );

  const toggle = (value, setter) =>
    setter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = product.filter((p) => {
      if (categories.length && !categories.includes(p.category)) return false;
      if (subCategories.length && !subCategories.includes(p.subCategory)) return false;
      if (q && !p.name?.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === "low") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "high") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "newest") list = [...list].sort((a, b) => (b.date || 0) - (a.date || 0));

    return list;
  }, [product, search, categories, subCategories, sort]);

  const hasFilters = search || categories.length || subCategories.length;

  const clearFilters = () => {
    setSearch("");
    setCategories([]);
    setSubCategories([]);
  };

  const FilterGroup = ({ title, options, selected, setter }) => (
    <div className="rounded-2xl border border-black/10 bg-white p-5 shadow-sm">
      <h3 className="text-xs font-bold uppercase tracking-widest text-black">{title}</h3>
      <div className="mt-2 h-0.5 w-6 bg-red-600 rounded-full" />
      <div className="mt-4 space-y-2.5">
        {options.length === 0 && <p className="text-xs text-black/40">No options available</p>}
        {options.map((opt) => (
          <label
            key={opt}
            className="flex cursor-pointer items-center justify-between rounded-lg p-1.5 text-sm text-black/80 transition hover:bg-[#F5F5F5]"
          >
            <div className="flex items-center gap-2.5">
              <input
                type="checkbox"
                checked={selected.includes(opt)}
                onChange={() => toggle(opt, setter)}
                className="h-4 w-4 cursor-pointer rounded border-black/20 accent-red-600 focus:ring-0"
              />
              <span className="font-medium">{opt}</span>
            </div>
          </label>
        ))}
      </div>
    </div>
  );

  return (
    <main className="min-h-screen bg-[#F5F5F5] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Professional Header */}
        <div className="mb-12 text-center">
          <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-red-600/30 bg-white px-4 py-1 text-xs font-bold uppercase tracking-widest text-red-600 shadow-sm">
            <Sparkles size={13} className="animate-pulse" />
            Curated Catalog
          </div>
          <h1 className="text-3xl font-black tracking-tight text-black sm:text-4xl lg:text-5xl">
            Explore Our <span className="text-red-600">Collection</span>
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm font-light text-black/60 sm:text-base">
            Discover premium styles crafted for ultimate comfort, modern aesthetics, and daily wear.
          </p>
        </div>

        {/* Advanced Toolbar */}
        <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-black/10 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-black/40" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products by name..."
              aria-label="Search products"
              className="h-11 w-full rounded-xl border border-black/15 bg-white pl-11 pr-4 text-sm text-black outline-none transition placeholder:text-black/40 hover:border-black/30 focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              aria-label="Sort products"
              className="h-11 rounded-xl border border-black/15 bg-white px-4 text-sm font-medium text-black outline-none transition hover:border-black/30 focus:border-red-600 focus:ring-4 focus:ring-red-600/10"
            >
              <option value="relevant">Sort by: Relevant</option>
              <option value="newest">Sort by: Newest</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>

            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border-2 border-black px-4 text-xs font-bold uppercase tracking-wider text-black transition hover:bg-black hover:text-white lg:hidden"
            >
              <SlidersHorizontal size={15} /> Filters
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_1fr]">

          {/* Sidebar filters */}
          <aside className={`${showFilters ? "block" : "hidden"} space-y-4 lg:block`}>
            <FilterGroup title="Categories" options={categoryOptions} selected={categories} setter={setCategories} />
            <FilterGroup title="Product Types" options={subCategoryOptions} selected={subCategories} setter={setSubCategories} />

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-black/15 bg-white px-4 py-3 text-xs font-bold uppercase tracking-wider text-black transition hover:border-red-600 hover:text-red-600 shadow-sm"
              >
                <X size={15} /> Clear All Filters
              </button>
            )}
          </aside>

          {/* Products Section */}
          <section>
            <div className="mb-6 flex items-center justify-between">
              <p className="text-xs font-medium uppercase tracking-wider text-black/60">
                Showing <span className="font-bold text-black">{filtered.length}</span> of{" "}
                <span className="font-bold text-black">{product.length}</span> items
              </p>
            </div>

            {/* Loading Skeleton */}
            {loading && (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-black/10 bg-white">
                    <div className="aspect-square bg-black/5" />
                    <div className="space-y-3 p-4">
                      <div className="h-3 w-1/3 rounded bg-black/10" />
                      <div className="h-4 w-3/4 rounded bg-black/10" />
                      <div className="h-4 w-1/2 rounded bg-black/10" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div className="rounded-2xl border border-red-600/30 bg-red-50 p-6 text-center text-sm font-medium text-red-700 shadow-sm" role="alert">
                {error}
              </div>
            )}

            {/* Empty State */}
            {!loading && !error && filtered.length === 0 && (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-black/10 bg-white px-6 py-20 text-center shadow-sm">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F5F5F5] text-red-600">
                  <Inbox size={32} />
                </div>
                <h3 className="text-lg font-bold text-black">No products found</h3>
                <p className="mt-1 text-sm font-light text-black/60">
                  Search ya filters change karke dobara try karein.
                </p>
              </div>
            )}

            {/* Professional Grid */}
            {!loading && !error && filtered.length > 0 && (
              <div className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 xl:grid-cols-4">
                {filtered.map((item) => (
                  <Link
                    key={item._id}
                    to={`/collection/${item._id}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-600 hover:shadow-xl"
                  >
                    {/* Balanced Square Image Container */}
                    <div className="relative aspect-square w-full overflow-hidden bg-[#F5F5F5]">
                      <img
                        src={item.image1}
                        alt={item.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105 group-hover:opacity-0"
                      />
                      <img
                        src={item.image2 || item.image1}
                        alt={item.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
                      />

                      {item.bestSeller && (
                        <span className="absolute left-3 top-3 z-10 rounded-md bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-md">
                          Best Seller
                        </span>
                      )}
                    </div>

                    {/* Content Area */}
                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-red-600">
                          {item.category}
                          {item.subCategory ? ` · ${item.subCategory}` : ""}
                        </p>
                        <h3 className="mt-1 line-clamp-1 text-sm font-bold text-black transition-colors group-hover:text-red-600 sm:text-base">
                          {item.name}
                        </h3>
                      </div>
                      
                      <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3">
                        {/* یہ حصہ ایڈمن پینل سے تبدیل ہونے والی قیمت کو خود بخود شو کرے گا */}
                        <span className="text-sm font-extrabold text-black">
                          {currency} {Number(item.price).toLocaleString()}
                        </span>
                        <span className="text-xs font-semibold text-red-600 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                          View →
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}