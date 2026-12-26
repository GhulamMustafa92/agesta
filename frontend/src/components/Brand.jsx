import React, { useState } from "react";
import { FiArrowRight, FiPlus, FiMinus, FiAward } from "react-icons/fi";

import pastle from "../assets/pastel.jpg";
import men from "../assets/men.webp";
import cup from "../assets/cup.jpg";
import cup2 from "../assets/cup2.jpg";
import graybag from "../assets/graybag.jpg";
import book2 from "../assets/book2.jpg";
import backpack from "../assets/backpack.jpg";
import buld from "../assets/bulb.jpg";
import bread from "../assets/bread.webp";

const brands = [
  { image: pastle, title: "Pastel Collection", className: "" },
  { image: cup, title: "Custom Mugs", className: "" },
  { image: cup2, title: "Signature Drinkware", className: "" },
  {
    image: men,
    title: "Men's Essentials",
    wide: true,
    className: "order-first col-span-2 lg:order-none",
  },
  { image: graybag, title: "Everyday Bags", className: "" },
  {
    image: book2,
    title: "Notebooks & Journals",
    wide: true,
    className: "col-span-2",
  },
  { image: backpack, title: "Travel Backpacks", className: "" },
  { image: buld, title: "Creative Lighting", className: "" },
];

const faqs = [
  {
    question: "Can I place an order over the phone?",
    answer:
      "Yes, our customer support team is available 24/7 to help you process orders directly over the phone and clarify any design queries.",
  },
  {
    question: "Where are your printing shops located?",
    answer:
      "We operate nationwide state-of-the-art facilities equipped with modern direct-to-garment and high-precision print production tools.",
  },
  {
    question: "What payment methods do you offer?",
    answer:
      "We accept all major credit/debit cards, bank transfers, mobile wallets (JazzCash/Easypaisa), and Cash on Delivery.",
  },
  {
    question: "When will I receive an invoice?",
    answer:
      "An automated PDF invoice is generated immediately upon checkout and dispatched directly to your registered email address.",
  },
];

/* ---------------------------- Brand Showcase ---------------------------- */
function BrandShowcase() {
  return (
    <section className="relative overflow-hidden border-t border-black/10 bg-white px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mx-auto mb-16 flex max-w-2xl flex-col items-center text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-red-600 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
            Trusted Brands
          </div>

          <h2 className="text-3xl font-extrabold tracking-tight text-black sm:text-4xl lg:text-5xl">
            Brands We <span className="text-red-600">Love</span>
          </h2>

          <p className="mt-4 text-base font-light leading-relaxed text-black/60">
            Quality products and everyday essentials, curated to make every
            brand stand out effortlessly.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2">
            <div className="h-1 w-12 rounded-full bg-black/10" />
            <div className="h-1.5 w-20 rounded-full bg-red-600" />
            <div className="h-1 w-12 rounded-full bg-black/10" />
          </div>
        </div>

        {/* Brand Grid */}
        <div className="grid auto-rows-[180px] grid-cols-2 gap-4 sm:auto-rows-[230px] sm:gap-5 lg:auto-rows-[240px] lg:grid-cols-5 lg:gap-6">
          {brands.map((brand) => (
            <a
              key={brand.title}
              href="/shop"
              className={`group relative isolate overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5] shadow-md transition-all duration-500 ease-out hover:-translate-y-1.5 hover:border-red-600 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 ${brand.className}`}
            >
              <img
                src={brand.image}
                alt={brand.title}
                loading="lazy"
                className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/85 via-black/30 to-transparent transition-all duration-500 group-hover:from-black/90 group-hover:via-black/45" />

              <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                <div className="mb-2 h-0.5 w-8 bg-red-600 transition-all duration-300 group-hover:w-14" />
                <h3
                  className={`font-bold leading-tight tracking-tight text-white drop-shadow-md ${
                    brand.wide
                      ? "text-lg sm:text-xl lg:text-2xl"
                      : "text-sm sm:text-base"
                  }`}
                >
                  {brand.title}
                </h3>

                <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F5F5] transition-all duration-300 group-hover:gap-2.5 group-hover:text-red-400">
                  Explore Collection
                  <FiArrowRight size={14} className="transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------ About + FAQ ----------------------------- */
function AboutFaq() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggle = (index) => {
    setOpenIndex((current) => (current === index ? null : index));
  };

  return (
    <section className="relative overflow-hidden border-t border-black/10 bg-[#F5F5F5] px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 lg:grid-cols-2 lg:gap-16">
        {/* Left: Content + FAQ */}
        <div className="order-2 lg:order-1">
          <div className="inline-flex items-center gap-2 rounded-full border border-red-600 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
            About Us
          </div>

          <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-black sm:text-4xl lg:text-5xl">
            We are just better quality for over{" "}
            <span className="text-red-600">35 years</span>
          </h2>

          <p className="mt-5 max-w-xl text-base font-light leading-relaxed text-black/60 sm:text-lg">
            We build and activate brands through cultural insight, vision, and
            the power of emotion across every touchpoint.
          </p>

          {/* FAQ Accordion */}
          <div className="mt-8 space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openIndex === index;

              return (
                <div
                  key={faq.question}
                  className={`overflow-hidden rounded-xl border bg-white transition-all duration-300 ${
                    isOpen
                      ? "border-red-600 shadow-lg"
                      : "border-black/10 shadow-sm hover:border-red-600/50"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggle(index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    id={`faq-button-${index}`}
                    className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 sm:px-6"
                  >
                    <span
                      className={`text-sm font-bold transition-colors duration-300 sm:text-base ${
                        isOpen ? "text-red-600" : "text-black"
                      }`}
                    >
                      {faq.question}
                    </span>

                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all duration-300 ${
                        isOpen
                          ? "border-red-600 bg-red-600 text-white"
                          : "border-black/20 bg-[#F5F5F5] text-black"
                      }`}
                    >
                      {isOpen ? <FiMinus size={16} /> : <FiPlus size={16} />}
                    </span>
                  </button>

                  <div
                    id={`faq-panel-${index}`}
                    role="region"
                    aria-labelledby={`faq-button-${index}`}
                    className={`grid transition-all duration-300 ease-out ${
                      isOpen
                        ? "grid-rows-[1fr] opacity-100"
                        : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="border-t border-black/10 px-5 pb-5 pt-4 text-xs font-light leading-relaxed text-black/60 sm:px-6 sm:text-sm">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Image & Floating Badge */}
        <div className="relative order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
          <div className="relative overflow-hidden rounded-2xl border border-black/10 bg-white p-3 shadow-xl">
            <img
              src={bread}
              alt="Brand Legacy"
              loading="lazy"
              className="h-[320px] w-full rounded-xl object-cover transition-transform duration-700 hover:scale-[1.03] sm:h-[420px] lg:h-[540px]"
            />
          </div>

          {/* Floating Experience Badge */}
          <div className="absolute -bottom-6 left-6 flex items-center gap-3.5 rounded-xl border border-white/10 bg-black p-4 shadow-2xl sm:left-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-red-600 text-white shadow-lg">
              <FiAward size={24} />
            </div>

            <div>
              <p className="text-xl font-extrabold leading-none text-white">
                35+ Years
              </p>
              <p className="mt-1 text-xs font-medium text-[#F5F5F5]/80">
                Of trusted quality
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Brand() {
  return (
    <>
      <BrandShowcase />
      <AboutFaq />
    </>
  );
}