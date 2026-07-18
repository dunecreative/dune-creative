"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

const NAV_ITEMS = [
  { name: "Dashboard", href: "/admin/dashboard" },
  { name: "Public Portfolios", href: "/admin/portfolios" },
  { name: "Private Galleries", href: "/admin/galleries" },
  { name: "Site Content", href: "/admin/content" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Don't show the admin sidebar on the login page
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">

      {/* Mobile Top Bar */}
      <header className="lg:hidden flex items-center justify-between px-4 py-4 border-b border-white/10 bg-black sticky top-0 z-50">
        <div>
          <h1 className="font-editorial text-xl tracking-widest uppercase leading-tight">
            Dune Creative
          </h1>
          <p className="text-[9px] text-zinc-500 tracking-[0.2em] uppercase">CMS Dashboard</p>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
          className="w-10 h-10 flex flex-col justify-center items-center gap-[5px] group"
        >
          <span className={`block h-[2px] w-6 bg-white transition-all duration-300 ${mobileMenuOpen ? "rotate-45 translate-y-[7px]" : ""}`} />
          <span className={`block h-[2px] w-6 bg-white transition-all duration-300 ${mobileMenuOpen ? "opacity-0" : ""}`} />
          <span className={`block h-[2px] w-6 bg-white transition-all duration-300 ${mobileMenuOpen ? "-rotate-45 -translate-y-[7px]" : ""}`} />
        </button>
      </header>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-[65px] z-40 bg-black/95 backdrop-blur flex flex-col">
          <nav className="flex flex-col gap-1 p-4 mt-2">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`px-5 py-4 text-sm font-sans tracking-wide transition-colors border-b border-white/5 ${
                    isActive
                      ? "text-white font-medium"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 mt-auto border-t border-white/10">
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="w-full px-5 py-4 text-sm font-sans tracking-wide text-red-400 hover:bg-red-500/10 transition-colors text-left"
            >
              Logout
            </button>
          </div>
        </div>
      )}

      {/* Desktop Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar — desktop only */}
        <aside className="hidden lg:flex w-64 border-r border-white/10 bg-black flex-col shrink-0 sticky top-0 h-screen">
          <div className="p-6 border-b border-white/10">
            <h1 className="font-editorial text-2xl tracking-widest uppercase">
              Dune<br />Creative
            </h1>
            <p className="text-[10px] text-zinc-500 tracking-[0.2em] uppercase mt-2">
              CMS Dashboard
            </p>
          </div>

          <nav className="flex-1 py-6 flex flex-col gap-2 px-4">
            {NAV_ITEMS.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-4 py-3 text-sm font-sans tracking-wide transition-colors ${
                    isActive
                      ? "bg-white/10 text-white font-medium"
                      : "text-zinc-400 hover:bg-white/5 hover:text-zinc-200"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-white/10">
            <button
              onClick={() => signOut({ callbackUrl: "/admin/login" })}
              className="w-full px-4 py-3 text-sm font-sans tracking-wide text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors text-left"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
