"use client";

import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SocialIcon } from "@/components/SocialIcon";
import type { HeaderContent, SocialLinksContent, SiteSettingsContent } from "@/lib/page-content-defaults";

interface HeaderProps {
  categories?: { name: string; slug: string }[];
  header: HeaderContent;
  social: SocialLinksContent;
  settings: SiteSettingsContent;
}

export default function Header({
  categories = [],
  header,
  social,
  settings,
}: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  const navLinks = useMemo(() => {
    return header.navLinks.map((link) => {
      if (link.usePortfolioCategories && categories.length > 0) {
        return {
          ...link,
          subMenu: categories.map((c) => ({
            name: c.name,
            href: `/portfolios/${c.slug}`,
          })),
        };
      }
      if (link.children && link.children.length > 0) {
        return {
          ...link,
          subMenu: link.children.map((c) => ({ name: c.label, href: c.href })),
        };
      }
      return { ...link, subMenu: undefined };
    });
  }, [header.navLinks, categories]);

  const visibleSocial = social.links.filter((s) => s.href && s.href !== "#");

  return (
    <header className="fixed top-0 left-0 w-full z-50 py-5 px-6 md:px-10 pointer-events-none">
      <div className="max-w-[1920px] mx-auto flex items-center justify-between gap-6 pointer-events-auto">
        {isHome ? (
          <div className="hidden md:flex items-center gap-5 opacity-0 pointer-events-none" aria-hidden>
            {visibleSocial.map((s) => (
              <span key={s.id} className="w-5 h-5 block" />
            ))}
          </div>
        ) : (
          <Link
            href="/"
            className="hidden md:flex items-center gap-2 font-editorial text-2xl md:text-3xl tracking-widest text-white leading-[0.85] uppercase"
          >
            {settings.logoType === "image" && settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="h-8 md:h-10 object-contain" />
            ) : (
              <span>
                {settings.logoLine1 || header.logoLine1} <br /> {settings.logoLine2 || header.logoLine2}
              </span>
            )}
          </Link>
        )}

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <div key={link.id} className="relative group">
              <Link
                href={link.href}
                className="text-sm font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors duration-300 relative py-1 block"
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-white transition-all duration-300 group-hover:w-full" />
              </Link>

              {link.subMenu && link.subMenu.length > 0 && (
                <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                  <div className="bg-black/95 backdrop-blur-md border border-white/5 p-4 flex flex-col gap-4 min-w-[200px]">
                    {link.subMenu.map((sub) => (
                      <Link
                        key={sub.href}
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

        <div className="hidden md:flex items-center gap-4 text-white">
          <div className="flex items-center gap-3 mr-2">
            <Link
              href="/gallery-access"
              className="text-[10px] font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors uppercase border border-white/20 px-3 py-1.5 rounded-full hover:bg-white/10"
            >
              Galleries
            </Link>
            <Link
              href="/admin"
              className="text-[10px] font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors uppercase border border-white/20 px-3 py-1.5 rounded-full hover:bg-white/10"
            >
              Admin
            </Link>
          </div>
          {visibleSocial.map((s) => (
            <a
              key={s.id}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="hover:text-zinc-300 transition-colors duration-300"
            >
              <SocialIcon platform={s.platform} />
            </a>
          ))}
        </div>

        <div className="flex md:hidden items-center justify-between w-full pointer-events-auto">
          {isHome ? (
            <div className="w-10 h-10" />
          ) : (
            <Link
              href="/"
              className="flex items-center gap-2 font-editorial text-2xl tracking-widest text-white leading-[0.85] uppercase"
            >
              {settings.logoType === "image" && settings.logoUrl ? (
                <img src={settings.logoUrl} alt="Logo" className="h-8 object-contain" />
              ) : (
                <span>
                  {settings.logoLine1 || header.logoLine1} <br /> {settings.logoLine2 || header.logoLine2}
                </span>
              )}
            </Link>
          )}

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-white hover:text-zinc-300 transition-colors focus:outline-none cursor-pointer"
            aria-label="Toggle Menu"
          >
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              {isMobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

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
                <div key={link.id} className="flex flex-col gap-4">
                  <Link
                    href={link.href}
                    onClick={() => !link.subMenu && setIsMobileMenuOpen(false)}
                    className="text-xl font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors"
                  >
                    {link.label}
                  </Link>
                  {link.subMenu && (
                    <div className="pl-4 flex flex-col gap-4 border-l border-white/10">
                      {link.subMenu.map((sub) => (
                        <Link
                          key={sub.href}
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

            <div className="flex flex-col gap-4 mt-8 pt-8 border-t border-white/10">
              <Link
                href="/gallery-access"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xs font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors uppercase"
              >
                Private Galleries
              </Link>
              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="text-xs font-semibold tracking-widest text-white hover:text-zinc-300 transition-colors uppercase"
              >
                Admin Dashboard
              </Link>
            </div>

            <div className="flex items-center gap-6 mt-12 text-white pb-10">
              {visibleSocial.map((s) => (
                <a
                  key={s.id}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="hover:text-zinc-300 transition-colors duration-300"
                >
                  <SocialIcon platform={s.platform} />
                </a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
