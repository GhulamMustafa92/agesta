import React from "react";
import { FiArrowRight } from "react-icons/fi";
import notFoundImg from "../assets/not.webp";

export default function Notfound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 overflow-hidden rounded-2xl border border-black/10 bg-white p-6 shadow-xl sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
        {/* Left: Text */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <div className="mx-auto mb-5 h-1 w-14 bg-red-600 lg:mx-0" />

          <span className="inline-flex items-center gap-2 rounded-full border border-red-600 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-red-600">
            <span className="h-2 w-2 animate-ping rounded-full bg-red-600" />
            Error 404
          </span>

          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-black sm:text-4xl lg:text-5xl">
            Oops! Page <span className="text-red-600">Not Found</span>
          </h1>

          <p className="mt-4 max-w-md text-base font-light leading-relaxed text-black/60 lg:max-w-lg">
            The page you are looking for may have been moved, renamed or
            no longer exists. Let&apos;s get you back on track.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center lg:justify-start">
            <a
              href="/"
              className="group inline-flex items-center gap-3 rounded-md border-2 border-red-600 bg-red-600 px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-red-600 hover:shadow-xl active:translate-y-0"
            >
              Back to Home
              <FiArrowRight className="transition-transform duration-300 group-hover:translate-x-1.5" />
            </a>

            <a
              href="/shop"
              className="inline-flex items-center gap-2 rounded-md border-2 border-black px-8 py-3.5 text-sm font-bold uppercase tracking-wider text-black transition-all duration-300 hover:-translate-y-0.5 hover:bg-black hover:text-white active:translate-y-0"
            >
              Continue Shopping
            </a>
          </div>
        </div>

        {/* Right: Image */}
        <div className="order-1 mx-auto w-full max-w-md lg:order-2 lg:max-w-none">
          <div className="overflow-hidden rounded-2xl border border-black/10 bg-[#F5F5F5] p-3 shadow-md">
            <img
              src={notFoundImg}
              alt="Page not found"
              className="h-auto max-h-[420px] w-full rounded-xl object-contain"
            />
          </div>
        </div>
      </div>
    </main>
  );
}