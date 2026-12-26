import React from "react";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import {
  FiChevronLeft,
  FiChevronRight,
  FiArrowRight,
} from "react-icons/fi";

// import ShopPopular from "../components/ShopPopular";
import Category from "../components/Category";
import Brand from "../components/Brand";

import back1 from "../assets/back1.webp";
import back2 from "../assets/back2.jpg";

const slides = [
  {
    image: back1,
    tag: "New Arrivals",
    title: "Fresh Picks, Delivered to Your Door",
    text: "Discover this season's best products at prices you'll love.",
    cta: "Shop Now",
    href: "/shop",
  },
  {
    image: back2,
    tag: "Limited Offer",
    title: "Up to 40% Off on Top Categories",
    text: "Grab exclusive deals before they're gone. Offer ends soon.",
    cta: "View Offers",
    href: "/offers",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">

      {/* Hero Carousel */}
      <section className="bg-white px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-black/90 bg-white shadow-sm sm:rounded-3xl">

          <Carousel
            autoPlay
            infiniteLoop
            stopOnHover
            swipeable
            emulateTouch
            interval={5000}
            transitionTime={700}
            showThumbs={false}
            showStatus={false}
            showIndicators={true}

            renderArrowPrev={(onClick, hasPrev, label) => (
              <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className="absolute left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F5F5] bg-white text-xl text-black shadow-md transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white lg:flex"
              >
                <FiChevronLeft />
              </button>
            )}

            renderArrowNext={(onClick, hasNext, label) => (
              <button
                type="button"
                onClick={onClick}
                aria-label={label}
                className="absolute right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#F5F5F5] bg-white text-xl text-black shadow-md transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white lg:flex"
              >
                <FiChevronRight />
              </button>
            )}

            renderIndicator={(onClick, isSelected, index, label) => (
              <li key={index} className="inline-block">
                <button
                  type="button"
                  onClick={onClick}
                  aria-label={`${label} ${index + 1}`}
                  className={`mx-1 h-2 rounded-full transition-all duration-500 ${
                    isSelected
                      ? "w-8 bg-red-600"
                      : "w-2 bg-[#F5F5F5] hover:bg-red-600"
                  }`}
                />
              </li>
            )}
          >

            {slides.map((slide) => (
              <div
                key={slide.title}
                className="relative flex min-h-[450px] items-center overflow-hidden bg-cover bg-center text-left sm:min-h-[500px] lg:min-h-[550px]"
                style={{
                  backgroundImage: `url(${slide.image})`,
                }}
              >
                {/* Dark Overlay */}
                <div className="absolute inset-0 bg-gradient-to-l from-black/80 via-black/50 to-black/20" />

                {/* Content */}
                <div className="relative z-10 ml-auto w-full px-6 py-16 text-right sm:px-12 lg:px-20">
                  <div className="ml-auto max-w-2xl">

                    {/* Red Accent */}
                    <div className="mb-6 ml-auto h-1 w-14 rounded-full bg-red-600" />

                    {/* Tag */}
                    <span className="inline-flex items-center gap-2 rounded-full border border-red-600 bg-black/60 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm">
                      <span className="h-2 w-2 rounded-full bg-red-600" />
                      {slide.tag}
                    </span>

                    {/* Heading */}
                    <h2 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-6xl">
                      {slide.title}
                    </h2>

                    {/* Description */}
                    <p className="ml-auto mt-5 max-w-lg text-sm leading-7 text-[#F5F5F5] sm:text-base lg:text-lg">
                      {slide.text}
                    </p>

                    {/* Button */}
                    <div className="mt-8">
                      <a
                        href={slide.href}
                        className="group inline-flex items-center gap-3 rounded-lg border-2 border-red-600 bg-red-600 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-red-600"
                      >
                        {slide.cta}
                        <FiArrowRight className="text-lg transition-transform duration-300 group-hover:translate-x-2" />
                      </a>
                    </div>

                    {/* Bottom Label */}
                    <div className="mt-10 flex items-center justify-end gap-3 border-t border-white/30 pt-6">
                      <span className="text-xs font-semibold uppercase tracking-widest text-[#F5F5F5]">
                        Quality Products · Great Value
                      </span>
                      <div className="h-1 w-10 rounded-full bg-red-600" />
                    </div>

                  </div>
                </div>
              </div>
            ))}

          </Carousel>

        </div>
      </section>

      {/* Other Sections */}
      <div className="bg-white">
        {/* <ShopPopular /> */}
        <Category />
        <Brand />
      </div>

    </main>
  );
}