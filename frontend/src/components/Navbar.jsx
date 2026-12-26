import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import logo from "../assets/logo.png";
import { auth } from "../../utils/Firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  FiSearch,
  FiPhone,
  FiUser,
  FiHeart,
  FiShoppingCart,
  FiMenu,
  FiX,
  FiChevronRight,
} from "react-icons/fi";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/collection", label: "collection" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/admin-login", label: "Admin Login" },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  // Cart ki total quantity Redux se
  const cartCount = useSelector((s) =>
    s.cart.items.reduce((sum, i) => sum + i.qty, 0),
  );

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-black/95 shadow-2xl backdrop-blur-md transition-all">
      {/* Top announcement bar */}
      <div className="flex items-center justify-center gap-2 bg-red-600 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-white shadow-inner">
        <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
        Free shipping on orders over <span className="font-bold text-[#F5F5F5] underline underline-offset-2">Rs. 5,000</span>
      </div>

      {/* Main navbar (Grid layout optimized for wider centered search) */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 items-center gap-4 px-4 py-3 sm:px-6 md:grid-cols-[auto_1fr_auto] lg:px-8">

        {/* 1. LEFT SECTION: Mobile menu toggle & Logo */}
        <div className="flex items-center justify-start gap-3">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-xl text-white transition hover:border-red-600 hover:bg-red-600 hover:text-white md:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <FiX /> : <FiMenu />}
          </button>

          <a href="/" className="group flex transform items-center gap-2 transition duration-300 hover:scale-[1.02]">
            <img
              src={logo}
              alt="Store logo"
              className="h-9 w-auto object-contain drop-shadow-[0_0_12px_rgba(220,38,38,0.3)] sm:h-12"
            />
          </a>
        </div>

        {/* 2. CENTER SECTION: Wider and Centered Search Bar */}
        <div className="hidden w-full justify-center px-6 md:flex">
          <form
            onSubmit={(e) => e.preventDefault()}
            className="relative flex w-full max-w-xl items-center overflow-hidden rounded-full border border-white/20 bg-white/5 p-1 transition-all duration-300 focus-within:border-red-600 focus-within:bg-white/10 focus-within:shadow-[0_0_20px_rgba(220,38,38,0.25)] lg:ml-50"
          >
            <FiSearch className="ml-3.5 shrink-0 text-lg text-[#F5F5F5]/70" />

            <input
              type="search"
              placeholder="Search premium products..."
              aria-label="Search products"
              className="w-full bg-transparent px-3 py-1.5 text-sm text-white outline-none placeholder:text-[#F5F5F5]/50"
            />

            <button
              type="submit"
              className="shrink-0 rounded-full bg-red-600 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-md transition-all duration-300 hover:bg-white hover:text-red-600 active:scale-95"
            >
              Search
            </button>
          </form>
        </div>

        {/* 3. RIGHT SECTION: Action icons & Contact */}
        <div className="flex items-center justify-end gap-3 sm:gap-5">
          {/* Contact */}
          <a
            href="tel:+923495540586"
            className="hidden items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-3.5 py-1.5 transition-all duration-300 hover:border-red-600/60 hover:bg-white/10 xl:flex"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-red-600/15 text-lg text-red-500">
              <FiPhone />
            </span>
            <span className="text-left">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#F5F5F5]/60">
                Support 24/7
              </span>
              <span className="text-xs font-bold tracking-wide text-white">
                +92 349 5540586
              </span>
            </span>
          </a>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Account / Profile Link */}
            <a
              href="/contact"
              aria-label="Account"
              className="group flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-white backdrop-blur-md transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white"
            >
              {currentUser && currentUser.photoURL ? (
                <img
                  src={currentUser.photoURL}
                  alt="Profile"
                  className="h-7 w-7 rounded-lg object-cover ring-2 ring-red-600/70 transition group-hover:scale-105"
                />
              ) : currentUser ? (
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-600 text-xs font-bold text-white shadow-md">
                  {currentUser.displayName ? (
                    currentUser.displayName[0].toUpperCase()
                  ) : (
                    <FiUser size={15} />
                  )}
                </div>
              ) : (
                <FiUser />
              )}
            </a>

            {/* Wishlist */}
            <button
              type="button"
              aria-label="Wishlist"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-white backdrop-blur-md transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white"
            >
              <FiHeart />
            </button>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-lg text-white backdrop-blur-md transition-all duration-300 hover:border-red-600 hover:bg-red-600 hover:text-white"
            >
              <FiShoppingCart />
              {cartCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-black text-white shadow-lg ring-2 ring-black">
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile search bar */}
      <div className="px-4 pb-3 md:hidden">
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex items-center rounded-full border border-white/20 bg-white/5 px-4 focus-within:border-red-600"
        >
          <FiSearch className="text-base text-[#F5F5F5]/70" />
          <input
            type="search"
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-[#F5F5F5]/50"
          />
        </form>
      </div>

      {/* Mobile menu (Drawer style) */}
      <nav
        className={`overflow-hidden border-t border-white/10 bg-black backdrop-blur-xl transition-all duration-300 md:hidden ${
          menuOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col px-4 py-3 text-sm font-semibold">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-between border-b border-white/10 py-3 text-[#F5F5F5] transition hover:text-red-500 last:border-b-0"
            >
              <span>{link.label}</span>
              <FiChevronRight className="text-xs opacity-60" />
            </a>
          ))}
        </div>
      </nav>

      {/* Category navigation (Desktop) */}
      <nav className="hidden border-t border-white/10 bg-black/90 backdrop-blur-md md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-10 px-6 py-2.5 text-xs font-bold uppercase tracking-wider">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative text-[#F5F5F5]/80 transition-colors duration-300 hover:text-red-500 after:absolute after:-bottom-1 after:left-0 after:h-[2px] after:w-0 after:bg-red-600 after:transition-all after:duration-300 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
}