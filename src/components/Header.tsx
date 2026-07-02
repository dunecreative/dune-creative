"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const navLinks = [
    {
      name: "PORTFOLIOS",
      href: "/portfolios",
      subMenu: [
        { name: "Beauty", href: "/portfolios/beauty" },
        { name: "Fashion", href: "/portfolios/fashion" },
        { name: "Advertising", href: "/portfolios/advertising" },
        { name: "Automobile", href: "/portfolios/automobile" },
        { name: "Interior", href: "/portfolios/interior" },
      ]
    },
    { name: "MOTION", href: "/motion" },
    { name: "ABOUT", href: "/about" },
    { name: "CONTACT", href: "/contact" },
  ];

  const socialLinks = [
    {
      name: "Instagram",
      href: "#",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      ),
    },
    {
      name: "Facebook",
      href: "#",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
        </svg>
      ),
    },
    {
      name: "X (Twitter)",
      href: "#",
      icon: (
        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: "YouTube",
      href: "#",
      icon: (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M23.498 6.163a3.003 3.003 0 00-2.11-2.108C19.53 3.5 12 3.5 12 3.5s-7.53 0-9.388.555A3.003 3.003 0 00.502 6.163C0 8.07 0 12 0 12s0 3.93.502 5.837a3.003 3.003 0 002.11 2.108C4.47 20.5 12 20.5 12 20.5s7.53 0 9.388-.555a3.003 3.003 0 002.11-2.108C24 15.93 24 12 24 12s0-3.93-.502-5.837zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
        </svg>
      ),
    },
  ];

  return (
    <header className="fixed top-0 left-0 w-full z-50 py-5 px-6 md:px-10 pointer-events-none">
      <div className="max-w-[1920px] mx-auto flex items-center justify-between gap-6 pointer-events-auto">

        {/* ─── DESKTOP LAYOUT ─── */}

        {/* Left Logo / Spacer */}
        {isHome ? (
          <div className="hidden md:flex items-center gap-5 opacity-0 pointer-events-none" aria-hidden>
            {socialLinks.map((s) => (
              <span key={s.name} className="w-5 h-5 block" />
            ))}
          </div>
        ) : (
          <Link href="/" className="hidden md:block font-editorial text-2xl md:text-3xl tracking-widest text-white leading-[0.85] uppercase">
            SAGAR <br /> AHUJA
          </Link>
        )}

        {/* CENTER — Navigation links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <div key={link.name} className="relative group">
              <Link
                href={link.href}
                className="text-sm font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors duration-300 relative py-1 block"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
              </Link>

              {/* Desktop Dropdown Submenu */}
              {link.subMenu && (
                <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <div className="bg-black/95 backdrop-blur-md border border-white/5 p-4 flex flex-col gap-4 min-w-[200px]">
                    {link.subMenu.map(sub => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className="text-xs font-semibold tracking-widest text-zinc-400 hover:text-white uppercase transition-colors"
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* RIGHT — Social icons (desktop) */}
        <div className="hidden md:flex items-center gap-5 text-white">
          {socialLinks.map((s) => (
            <a
              key={s.name}
              href={s.href}
              aria-label={s.name}
              className="hover:text-zinc-300 transition-colors duration-300"
            >
              {s.icon}
            </a>
          ))}
        </div>

        {/* ─── MOBILE LAYOUT ─── */}
        <div className="flex md:hidden items-center justify-between w-full pointer-events-auto">
          {/* Mobile — Logo Left or Empty Space */}
          {isHome ? (
            <div className="w-10 h-10" />
          ) : (
            <Link href="/" className="font-editorial text-2xl tracking-widest text-white leading-[0.85] uppercase">
              SAGAR <br /> AHUJA
            </Link>
          )}

          {/* Mobile — Hamburger right */}
          <div className="flex items-center gap-5">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle Menu"
            >
              <svg
                className="w-7 h-7"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
              >
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                )}
              </svg>
            </button>
          </div>
        </div>

      </div>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25 }}
            className="md:hidden absolute top-full left-0 w-full h-[calc(100vh-80px)] overflow-y-auto bg-black/95 backdrop-blur-md border-t border-white/5 py-8 px-6 flex flex-col justify-between pointer-events-auto"
          >
            <div className="flex flex-col gap-8">
              {navLinks.map((link) => (
                <div key={link.name} className="flex flex-col gap-4">
                  <Link
                    href={link.href}
                    onClick={() => !link.subMenu && setIsMobileMenuOpen(false)}
                    className="text-xl font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors"
                  >
                    {link.name}
                  </Link>
                  {link.subMenu && (
                    <div className="pl-4 flex flex-col gap-4 border-l border-white/10">
                      {link.subMenu.map(sub => (
                        <Link
                          key={sub.name}
                          href={sub.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="text-sm font-semibold tracking-widest text-zinc-400 hover:text-white uppercase transition-colors"
                        >
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Mobile Social Links */}
            <div className="flex items-center gap-6 mt-12 text-white pb-10">
              {socialLinks.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  aria-label={s.name}
                  className="hover:text-zinc-300 transition-colors duration-300"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
