import React from "react";
import {
  FiArrowRight,
  FiShield,
  FiTruck,
  FiHeart,
  FiAward,
  FiRefreshCw,
  FiHeadphones,
} from "react-icons/fi";

import back1 from "../assets/back1.webp";
import back2 from "../assets/back2.jpg";

const STORE_NAME = "Our Store"; // apne store ka naam yahan likho

const stats = [
  { value: "10K+", label: "Happy Customers" },
  { value: "500+", label: "Products" },
  { value: "50+", label: "Brands" },
  { value: "24/7", label: "Support" },
];

const values = [
  {
    icon: FiAward,
    title: "Quality First",
    text: "Har product hum khud check karte hain taake aapko sirf behtareen cheez mile.",
  },
  {
    icon: FiTruck,
    title: "Fast Delivery",
    text: "Aapka order jaldi aur safe tareeqe se aapke darwaze tak pahunchta hai.",
  },
  {
    icon: FiShield,
    title: "Secure Shopping",
    text: "Aapka data aur payment hamesha mehfooz rehte hain.",
  },
  {
    icon: FiRefreshCw,
    title: "Easy Returns",
    text: "Product pasand na aaye to asaan return aur exchange policy.",
  },
  {
    icon: FiHeadphones,
    title: "Friendly Support",
    text: "Koi bhi sawal ho, hamari team madad ke liye hamesha maujood hai.",
  },
  {
    icon: FiHeart,
    title: "Customer Love",
    text: "Aapki khushi hamari sab se badi kamyabi hai.",
  },
];

const steps = [
  { no: "01", title: "Browse", text: "Categories aur brands mein se apni pasand dhoondo." },
  { no: "02", title: "Order", text: "Cart mein add karo aur asaani se checkout karo." },
  { no: "03", title: "Enjoy", text: "Order ghar par receive karo aur mazay se use karo." },
];

export default function About() {
  return (
    <main className="min-h-screen bg-white text-black">
      {/* Hero */}
      <section className="px-3 py-5 sm:px-6 sm:py-8 lg:px-10">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-2xl border border-black/90 shadow-sm sm:rounded-3xl">
          <div
            className="relative flex min-h-[320px] items-center bg-cover bg-center sm:min-h-[400px]"
            style={{ backgroundImage: `url(${back2})` }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/20" />
            <div className="relative z-10 w-full px-6 py-14 sm:px-12 lg:px-20">
              <div className="mb-6 h-1 w-14 rounded-full bg-red-600" />
              <span className="inline-flex items-center gap-2 rounded-full border border-red-600 bg-black/60 px-4 py-2 text-xs font-bold uppercase tracking-widest text-white backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-red-600" />
                About Us
              </span>
              <h1 className="mt-6 max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-6xl">
                We Bring Quality <span className="text-red-600">Closer</span> to You
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#F5F5F5] sm:text-base lg:text-lg">
                {STORE_NAME} ek bharosemand online store hai jahan quality
                products, achi qeemat aur behtareen service ek saath milti hain.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="px-4 py-12 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="absolute -bottom-3 -left-3 h-full w-full rounded-2xl border-2 border-red-600" />
            <img
              src={back1}
              alt={`${STORE_NAME} story`}
              className="relative h-80 w-full rounded-2xl border border-black/90 object-cover sm:h-96"
            />
          </div>

          <div>
            <div className="mb-4 h-1 w-14 rounded-full bg-red-600" />
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Our <span className="text-red-600">Story</span>
            </h2>
            <p className="mt-5 text-sm leading-7 text-black/70 sm:text-base">
              Hum ne ye store is soch ke saath shuru kiya ke achi cheezein har
              kisi ki pahunch mein honi chahiye. Aaj hum chunay hue products aur
              mashhoor brands ek hi jagah par pesh karte hain.
            </p>
            <p className="mt-4 text-sm leading-7 text-black/70 sm:text-base">
              Hamara maqsad sirf cheezein bechna nahi, balke aap ka bharosa
              jeetna hai. Isi liye hum quality, transparency aur customer
              satisfaction ko sab se upar rakhte hain.
            </p>

            <div className="mt-8">
              <a
                href="/shop"
                className="group inline-flex items-center gap-3 rounded-lg border-2 border-red-600 bg-red-600 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-white hover:text-red-600"
              >
                Start Shopping
                <FiArrowRight className="text-lg transition-transform duration-300 group-hover:translate-x-2" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-black px-4 py-12 sm:px-6 lg:px-10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <p className="text-4xl font-extrabold text-white sm:text-5xl">
                {s.value}
              </p>
              <div className="mx-auto mt-3 h-1 w-8 rounded-full bg-red-600" />
              <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#F5F5F5]">
                {s.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-[#F5F5F5] px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 h-1 w-14 rounded-full bg-red-600" />
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Why <span className="text-red-600">Choose Us</span>
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm font-light text-black/60">
              Wo wajohat jin ki bina par hazaron customers hum par bharosa karte hain.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="group rounded-2xl border border-black/10 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-red-600"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5F5F5] text-xl text-red-600 transition-all duration-300 group-hover:bg-red-600 group-hover:text-white">
                    <Icon />
                  </div>
                  <h3 className="mt-5 text-lg font-bold">{v.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-black/60">{v.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-4 h-1 w-14 rounded-full bg-red-600" />
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              How It <span className="text-red-600">Works</span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {steps.map((s) => (
              <div
                key={s.no}
                className="rounded-2xl border border-black/90 bg-white p-8 text-center shadow-sm"
              >
                <span className="text-5xl font-extrabold text-red-600">{s.no}</span>
                <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-black/60">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-3 pb-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-7xl rounded-2xl bg-black px-6 py-14 text-center sm:rounded-3xl sm:px-12">
          <div className="mx-auto mb-5 h-1 w-14 rounded-full bg-red-600" />
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to <span className="text-red-600">Shop</span>?
          </h2>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#F5F5F5] sm:text-base">
            Hamare collection ko explore karo aur apni pasand ki cheez dhoondo.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href="/shop"
              className="rounded-lg border-2 border-red-600 bg-red-600 px-8 py-4 text-sm font-bold uppercase tracking-wide text-white transition-all duration-300 hover:bg-white hover:text-red-600"
            >
              Shop Now
            </a>
            <a
              href="/contact"
              className="rounded-lg border-2 border-white px-8 py-4 text-sm font-bold uppercase tracking-wide text-white transition-all duration-300 hover:border-red-600 hover:text-red-600"
            >
              Contact Us
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}