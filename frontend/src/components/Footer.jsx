import React from "react";
import {
  FiArrowRight,
  FiMail,
  FiPhoneCall,
  FiMapPin,
  FiFacebook,
  FiInstagram,
  FiTwitter,
  FiLinkedin,
} from "react-icons/fi";

const linkGroups = [
  {
    title: "Information",
    links: ["Help Center", "Shipping", "Returns", "Policies", "Gift Cards"],
  },
  {
    title: "About Us",
    links: [
      "Our Story",
      "Contacts",
      "Affiliate Program",
      "Referral Program",
      "Careers",
    ],
  },
  {
    title: "Useful Links",
    links: ["My Account", "Order Tracking", "All Products", "All Services"],
  },
];

const socials = [
  { icon: FiFacebook, label: "Facebook" },
  { icon: FiInstagram, label: "Instagram" },
  { icon: FiTwitter, label: "Twitter" },
  { icon: FiLinkedin, label: "LinkedIn" },
];

function Footer() {
  return (
    <footer className="relative overflow-hidden border-t-4 border-red-600 bg-black text-white">
      <div className="relative mx-auto max-w-7xl px-4 pt-16 sm:px-6 sm:pt-20 lg:px-8">
        {/* Main Footer */}
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 py-14 sm:py-16 md:grid-cols-3 lg:grid-cols-12 lg:gap-x-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-3 lg:col-span-3">
            <a href="/" className="inline-block text-3xl font-extrabold tracking-tight">
              Agista<span className="text-red-600">.</span>
            </a>

            <p className="mt-4 max-w-xs text-sm leading-6 text-[#F5F5F5]/70">
              Modern promotional products for creative brands.
            </p>

            <div className="mt-6 flex gap-3">
              {socials.map((item) => {
                const Icon = item.icon;

                return (
                  <a
                    key={item.label}
                    href="#"
                    aria-label={item.label}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-[#F5F5F5] transition-all duration-300 hover:-translate-y-0.5 hover:border-red-600 hover:bg-red-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                  >
                    <Icon size={17} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Link Columns */}
          {linkGroups.map((group) => (
            <div key={group.title} className="lg:col-span-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-white">
                {group.title}
                <span className="mt-2 block h-0.5 w-8 bg-red-600" />
              </h3>

              <ul className="mt-5 space-y-3">
                {group.links.map((link) => (
                  <li key={link}>
                    <a
                      href="#"
                      className="group inline-flex items-center gap-1 text-sm text-[#F5F5F5]/70 transition-all duration-300 hover:translate-x-1 hover:text-red-500"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div className="col-span-2 md:col-span-3 lg:col-span-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              Contact
              <span className="mt-2 block h-0.5 w-8 bg-red-600" />
            </h3>

            <ul className="mt-5 space-y-5">
              <li className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
                  <FiPhoneCall size={18} />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#F5F5F5]/60">
                    24/7 Support
                  </p>
                  <a
                    href="tel:+1900818808"
                    className="mt-0.5 block text-base font-bold text-white transition-colors hover:text-red-500"
                  >
                    + 1900 818 808
                  </a>
                </div>
              </li>

              <li className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-600 text-white">
                  <FiMapPin size={18} />
                </span>
                <div>
                  <p className="text-xs font-medium text-[#F5F5F5]/60">Address</p>
                  <p className="mt-0.5 text-sm leading-6 text-[#F5F5F5]/80">
                    2118 Thornridge Cir.
                    <br />
                    Syracuse, Connecticut 35624
                  </p>
                </div>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col items-center justify-between gap-2 border-t border-white/15 py-6 text-center sm:flex-row sm:text-left">
          <p className="text-xs text-[#F5F5F5]/60 sm:text-sm">
            Copyright © 2026{" "}
            <span className="font-semibold text-white">Agista</span>. All
            rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;