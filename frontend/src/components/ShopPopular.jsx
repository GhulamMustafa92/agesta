import React from "react";

import shop1 from "../assets/shop1.webp";
import airbud from "../assets/airbud.jpg";
import backpack from "../assets/backpack.jpg";
import cup from "../assets/cup.jpg";
import cup2 from "../assets/cup2.jpg";
import jar from "../assets/jar.jpg";
import book2 from "../assets/book2.jpg";
import bulb from "../assets/bulb.jpg";
import graybag from "../assets/graybag.jpg";
import {
  FiArrowRight,
  FiHeart,
  FiShare2,
  FiEye,
  FiShoppingCart,
} from "react-icons/fi";

const products = [
  {
    image: shop1,
    title: "Premium Gift Collection",
    description: "Thoughtful gifts curated for every special occasion.",
    label: "Featured Collection",
  },
  {
    image: airbud,
    title: "Wireless Earbuds",
    description: "Everyday audio essentials with crystal clear sound.",
    label: "Popular",
  },
  {
    image: backpack,
    title: "Travel Backpacks",
    description: "Where modern street style meets functional utility.",
    label: "Best Seller",
  },
  {
    image: cup,
    title: "Custom Mugs",
    description: "Make every sip personal and memorable.",
  },
  {
    image: cup2,
    title: "Signature Drinkware",
    description: "Personalized gifts designed for everyone.",
  },
  {
    image: jar,
    title: "Storage Jars",
    description: "Simple, stylish everyday kitchen essentials.",
  },
  {
    image: book2,
    title: "Notebooks & Journals",
    description: "Capture your ideas and dreams in style.",
  },
  {
    image: bulb,
    title: "Creative Lighting",
    description: "Bright, aesthetic ideas for modern spaces.",
  },
  {
    image: graybag,
    title: "Back Pack",
    description: "Durable gear designed for future stars.",
  },
];

export default function ShopPopular() {
  const handleAction = (action, product) => {
    console.log(`${action}: ${product.title}`);
  };

  return (
    <section className="relative overflow-hidden border-t border-black/10 bg-white px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-600 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
            Handpicked Favorites
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
            Explore Our Best Sellers &{" "}
            <span className="text-red-600">Trending Picks</span>
          </h2>

          <p className="mt-4 text-base font-light leading-relaxed text-black/60 sm:text-lg">
            Elevate your lifestyle with our most sought-after essentials,
            expertly crafted for unmatched quality, style, and utility.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2">
            <div className="h-1 w-12 rounded-full bg-black/10" />
            <div className="h-1.5 w-20 rounded-full bg-red-600" />
            <div className="h-1 w-12 rounded-full bg-black/10" />
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-4 md:auto-rows-[190px] md:[&>*:nth-child(8)]:col-span-2 md:[&>*:nth-child(9)]:col-span-2 lg:grid-cols-5 lg:auto-rows-[220px] lg:gap-6 lg:[&>*:nth-child(8)]:col-span-1 lg:[&>*:nth-child(9)]:col-span-1">
          {products.map((product, index) => (
            <div
              key={product.title}
              className={`group relative isolate min-h-[260px] overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5] shadow-md transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-red-600 hover:shadow-xl sm:min-h-[300px] md:min-h-0 ${
                index === 0 ? "col-span-2 row-span-1 md:min-h-0" : "col-span-1"
              }`}
            >
              {/* Product Image */}
              <img
                src={product.image}
                alt={product.title}
                loading="lazy"
                className="absolute inset-0 -z-20 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110"
              />

              {/* Dark Gradient Overlay */}
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-all duration-500 group-hover:from-black/90 group-hover:via-black/45" />

              {/* Product Label */}
              {product.label && (
                <span className="absolute left-3 top-3 z-10 inline-flex max-w-[75%] items-center gap-1.5 rounded-md bg-red-600 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white shadow-lg sm:left-4 sm:top-4 sm:text-[10px]">
                  <span className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-white" />
                  {product.label}
                </span>
              )}

              {/* Animated Action Icons */}
              <div className="absolute right-3 top-3 z-20 flex flex-col gap-2 sm:right-4 sm:top-4">
                {[
                  {
                    icon: FiHeart,
                    label: "Add to favourites",
                    action: "Favourite",
                  },
                  {
                    icon: FiShare2,
                    label: "Share product",
                    action: "Share",
                  },
                  {
                    icon: FiEye,
                    label: "Quick view",
                    action: "Quick view",
                  },
                ].map((item, iconIndex) => {
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.action}
                      type="button"
                      aria-label={item.label}
                      title={item.label}
                      onClick={() => handleAction(item.action, product)}
                      className="flex h-8 w-8 translate-x-10 cursor-pointer items-center justify-center rounded-full bg-white text-black opacity-0 shadow-lg transition-all duration-300 ease-out hover:scale-110 hover:bg-red-600 hover:text-white focus-visible:translate-x-0 focus-visible:opacity-100 group-hover:translate-x-0 group-hover:opacity-100 sm:h-9 sm:w-9"
                      style={{
                        transitionDelay: `${iconIndex * 50}ms`,
                      }}
                    >
                      <Icon size={15} strokeWidth={2} />
                    </button>
                  );
                })}
              </div>

              {/* Product Details */}
              <div
                className={`absolute inset-x-0 bottom-0 z-10 flex flex-col justify-end p-4 text-white transition-all duration-500 sm:p-5 ${
                  index === 0 ? "pb-4 sm:pb-5" : "pb-4 sm:pb-5"
                }`}
              >
                <div className="mb-2 h-0.5 w-8 bg-red-600 transition-all duration-300 group-hover:w-14" />

                <h3
                  className={`font-bold leading-tight tracking-tight text-white drop-shadow-md ${
                    index === 0
                      ? "text-xl sm:text-2xl lg:text-3xl"
                      : "text-sm sm:text-base lg:text-lg"
                  }`}
                >
                  {product.title}
                </h3>

                <p
                  className={`mt-1 font-light leading-relaxed text-[#F5F5F5]/80 ${
                    index === 0
                      ? "max-w-sm text-xs sm:text-sm"
                      : "line-clamp-2 text-[11px] sm:text-xs"
                  }`}
                >
                  {product.description}
                </p>

                <div className="mt-3 flex items-center justify-between gap-2">
                  <a
                    href="/shop"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F5] transition-all duration-300 hover:gap-2 hover:text-red-400 sm:text-sm"
                  >
                    Explore
                    <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                  </a>

                  {/* Add to Cart Button */}
                  <button
                    type="button"
                    onClick={() => handleAction("Add to cart", product)}
                    className="flex cursor-pointer items-center gap-1.5 rounded-md border border-red-600 bg-red-600 px-3.5 py-2 text-xs font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:border-white hover:bg-white hover:text-red-600 active:scale-95 sm:px-4 sm:py-2.5"
                  >
                    <FiShoppingCart size={14} />
                    <span className="hidden sm:inline">Add to Cart</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* View All Products Button */}
        <div className="mt-14 flex justify-center">
          <a
            href="/shop"
            className="group inline-flex cursor-pointer items-center gap-3 rounded-md border-2 border-red-600 bg-red-600 px-9 py-4 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-red-600 hover:shadow-xl active:translate-y-0"
          >
            View All Products
            <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5" />
          </a>
        </div>
      </div>
    </section>
  );
}