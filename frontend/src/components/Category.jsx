import React from "react";
import {
  FiArrowRight,
  FiType,
  FiImage,
  FiGrid,
  FiStar,
  FiCheckCircle,
} from "react-icons/fi";

import shirt1 from "../assets/t-shirtman1.jpg";
import shirt2 from "../assets/jacketforkids.jpg";
import shirt3 from "../assets/jacketforkidsgirl.jpg";
import shirt4 from "../assets/jacketformen.jpg";
import shirt5 from "../assets/jacketforwomen.jpg";
import shirt6 from "../assets/pantman44.jpg";
import shirt7 from "../assets//t-shirtwomen1.jpg";
import bg1 from "../assets/bg6.webp";
import bg2 from "../assets/bg7.webp";
import bg3 from "../assets/bg3.webp";
import bg4 from "../assets/bg4.webp";
import bg5 from "../assets/bg5.webp";

const categories = [
  {
    image: shirt1,
    title: "Men's T-Shirts",
    text: "Comfortable everyday tees for men.",
  },
  {
    image: shirt2,
    title: "Boys' Jackets",
    text: "Warm, cozy jackets for boys.",
  },
  {
    image: shirt3,
    title: "Girls' Jackets",
    text: "Stylish jackets for little girls.",
  },
  {
    image: shirt4,
    title: "Men's Jackets",
    text: "Bold outerwear for every season.",
  },
  {
    image: shirt5,
    title: "Women's Jackets",
    text: "Chic layers for every look.",
  },
  {
    image: shirt6,
    title: "Kids' Pants",
    text: "Soft, flexible pants for active kids.",
  },
  {
    image: shirt7,
    title: "Women's T-Shirts",
    text: "Soft, stylish tees for women.",
  },
];

const features = [
  {
    icon: FiType,
    title: "Premium Fabrics",
    description:
      "Soft, breathable and durable materials chosen for all-day comfort.",
  },
  {
    icon: FiImage,
    title: "Latest Trends",
    description:
      "Fresh styles for men, women and kids, updated every season.",
  },
  {
    icon: FiGrid,
    title: "Perfect Fit",
    description:
      "A wide range of sizes so everyone finds a fit that feels right.",
  },
  {
    icon: FiCheckCircle,
    title: "Easy Returns",
    description:
      "Shop with confidence with simple exchanges and hassle-free returns.",
  },
];

export default function Category() {
  return (
    <>
      {/* 1. Categories Section */}
      <section className="relative overflow-hidden border-t border-black/10 bg-white py-20 sm:py-28">
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Section Heading */}
          <div className="mb-16 flex flex-col items-center text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-600 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-600">
              <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
              Explore Our Collection
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
              Shop by <span className="text-red-600">Category</span>
            </h2>

            <p className="mt-4 max-w-xl text-base font-light leading-relaxed text-black/60">
              Discover the latest styles for men, women and kids, made for
              comfort and everyday wear.
            </p>

            <div className="mt-6 flex items-center justify-center gap-2">
              <div className="h-1 w-12 rounded-full bg-black/10" />
              <div className="h-1.5 w-20 rounded-full bg-red-600" />
              <div className="h-1 w-12 rounded-full bg-black/10" />
            </div>
          </div>

          {/* Categories Grid */}
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 lg:gap-x-5">
            {categories.map((cat) => (
              <a
                key={cat.title}
                href="/collection"
                className="group flex flex-col items-center rounded-2xl border border-transparent p-3 text-center transition-all duration-300 hover:border-black/10 hover:bg-[#F5F5F5]"
              >
                <div className="aspect-square w-24 overflow-hidden rounded-full border-2 border-black/10 bg-[#F5F5F5] shadow-md transition-all duration-500 group-hover:scale-105 group-hover:border-red-600 group-hover:shadow-xl sm:w-28 lg:w-32">
                  <img
                    src={cat.image}
                    alt={cat.title}
                    loading="lazy"
                    className="h-full w-full rounded-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                </div>

                <h3 className="mt-4 text-sm font-bold text-black transition-colors duration-300 group-hover:text-red-600 sm:text-base">
                  {cat.title}
                </h3>

                <p className="mt-1 min-h-[40px] max-w-[200px] text-xs font-light leading-5 text-black/60 sm:text-xs">
                  {cat.text}
                </p>

                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-red-600 transition-all duration-300 group-hover:gap-2 sm:text-sm">
                  Shop Now
                  <FiArrowRight size={15} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
        {/* 2. Promotional Banners */}
      <section className="border-t border-black/10 bg-[#F5F5F5] px-4 py-12 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left Banner (text left) */}
          <div className="group relative min-h-[380px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl">
            <img
              src={bg2}
              alt="New season fashion collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10 transition-all duration-500 group-hover:from-black/90" />

            <div className="relative z-10 flex min-h-[380px] flex-col items-start justify-center p-6 text-left text-white sm:p-10 lg:p-12">
              <div className="mb-4 h-1 w-14 bg-red-600" />
              <span className="mb-4 inline-flex text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                New Season
              </span>

              <h2 className="max-w-md text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Fresh Styles
                <span className="mt-1 block text-red-500">For Every Season</span>
              </h2>

              <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#F5F5F5]/90 sm:text-base">
                Upgrade your wardrobe with trendy jackets and tees made for
                comfort and confidence.
              </p>

              <a
                href="/collection"
                className="mt-7 inline-flex items-center gap-3 rounded-md border-2 border-red-600 bg-red-600 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                Shop Now
                <FiArrowRight size={17} />
              </a>
            </div>
          </div>

          {/* Right Banner (text right) */}
          <div className="group relative min-h-[380px] overflow-hidden rounded-2xl border border-black/10 bg-white shadow-xl">
            <img
              src={bg1}
              alt="Kids and family clothing collection"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-fit transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-l from-black/85 via-black/55 to-black/10 transition-all duration-500 group-hover:from-black/90" />

            <div className="relative z-10 flex min-h-[380px] flex-col items-end justify-center p-6 text-right text-white sm:p-10 lg:p-12">
              <div className="mb-4 h-1 w-14 bg-red-600" />
              <span className="mb-4 inline-flex text-xs font-bold uppercase tracking-[0.25em] text-red-500">
                Dress the Family
              </span>

              <h2 className="max-w-md text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                Kids' Wear
                <span className="mt-1 block text-red-500">Soft &amp; Stylish</span>
              </h2>

              <p className="mt-4 max-w-sm text-sm font-light leading-relaxed text-[#F5F5F5]/90 sm:text-base">
                Cozy jackets and comfy pants designed for little ones who
                never stop moving.
              </p>

              <a
                href="/collection"
                className="mt-7 inline-flex items-center gap-3 rounded-md border-2 border-red-600 bg-red-600 px-7 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                Shop Kids
                <FiArrowRight size={17} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Features Section */}
      <section className="relative overflow-hidden border-t border-black/10 bg-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left: Image & Floating Badge */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5] p-3 shadow-xl">
                <img
                  src={bg3}
                  alt="Clothing collection showcase"
                  loading="lazy"
                  className="h-full max-h-[540px] w-full rounded-xl object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>

              {/* Floating Badge */}
              <div className="absolute -bottom-6 left-6 flex items-center gap-3.5 rounded-xl border border-white/10 bg-black p-4 shadow-2xl sm:left-8">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-600 text-white shadow-lg">
                  <FiStar size={24} className="fill-current" />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-white">
                    Wear It Your Way
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-[#F5F5F5]/80">
                    Comfort that fits your style
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Content & Features */}
            <div className="flex flex-col justify-center pt-4 lg:pt-0">
              <div className="mb-4 inline-flex items-center gap-2 self-start rounded-full border border-red-600 bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-red-600">
                <FiStar className="text-red-600" size={15} />
                <span>Fashion Made Easy</span>
              </div>

              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-black sm:text-4xl lg:text-5xl">
                We Dress You In{" "}
                <span className="block text-red-600">Style &amp; Comfort</span>
              </h2>

              <p className="mt-5 text-base font-light leading-relaxed text-black/60 sm:text-lg">
                From everyday tees to winter jackets, find quality clothing for
                the whole family at prices you will love.
              </p>

              {/* Features Grid */}
              <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {features.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.title}
                      className="group rounded-xl border border-black/10 bg-[#F5F5F5] p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-600 hover:bg-white hover:shadow-xl"
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-600/10 text-red-600 transition-all duration-300 group-hover:scale-105 group-hover:bg-red-600 group-hover:text-white">
                        <Icon size={22} />
                      </div>

                      <h3 className="mt-4 text-base font-bold text-black transition-colors group-hover:text-red-600">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs font-light leading-relaxed text-black/60">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>

              {/* CTA Button */}
              <div className="mt-8">
                <a
                  href="/collection"
                  className="inline-flex items-center gap-3 rounded-md border-2 border-red-600 bg-red-600 px-8 py-4 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-red-600 hover:shadow-xl active:scale-95"
                >
                  Shop Clothing
                  <FiArrowRight size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Deal of the Day Section */}
      <section className="border-t border-black/10 bg-[#F5F5F5] px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 rounded-2xl border border-black/10 bg-white p-6 shadow-xl sm:p-10 md:grid-cols-3 md:gap-8">
          {/* Left Image */}
          <div className="overflow-hidden rounded-xl border border-black/10 shadow-md">
            <img
              src={bg4}
              alt="Featured outfit"
              className="h-64 w-full transform object-cover transition-transform duration-700 hover:scale-105 sm:h-80 md:h-72"
            />
          </div>

          {/* Center Content */}
          <div className="text-center">
            <span className="mb-3 inline-block rounded-full border border-red-600 bg-white px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-red-600">
              Limited Time Offer
            </span>
            <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
              Deal of the <span className="text-red-600">Day</span>
            </h2>

            <p className="mt-3 text-sm font-light leading-relaxed text-black/60 sm:text-base">
              Grab Your Favorite Outfits Before Time Runs Out
            </p>

            <a
              href="/collection"
              className="mt-6 inline-flex items-center gap-2 rounded-md border-2 border-red-600 bg-red-600 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:scale-105 hover:bg-white hover:text-red-600"
            >
              Shop Now
              <FiArrowRight size={18} />
            </a>
          </div>

          {/* Right Image */}
          <div className="overflow-hidden rounded-xl border border-black/10 shadow-md">
            <img
              src={bg5}
              alt="Special deal outfit"
              className="h-64 w-full transform object-cover transition-transform duration-700 hover:scale-105 sm:h-80 md:h-72"
            />
          </div>
        </div>
      </section>
    </>
  );
}