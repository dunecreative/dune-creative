import React from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "../../components/Header";

const PORTFOLIOS = [
  {
    title: "BEAUTY",
    image: "/assets/portrait_fashion.png",
    href: "/portfolios/beauty",
  },
  {
    title: "FASHION",
    image: "/assets/hero_cinematic.png",
    href: "/portfolios/fashion",
  },
  {
    title: "ADVERTISING",
    image: "/assets/commercial_branding.png",
    href: "/portfolios/advertising",
  },
  {
    title: "AUTOMOBILE",
    image: "/assets/landscape_adventure.png",
    href: "/portfolios/automobile",
  },
  {
    title: "INTERIOR",
    image: "/assets/hero_cinematic.png",
    href: "/portfolios/interior",
  },
];

export default function PortfoliosPage() {
  return (
    <main className="relative min-h-screen bg-black select-none">
      <Header />

      <div className="pt-[1l00px] pb-20 px-4 md:px-10 max-w-[1920px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
          {PORTFOLIOS.map((portfolio, index) => (
            <Link
              key={portfolio.title}
              href={portfolio.href}
              className="group relative block aspect-[4/5] overflow-hidden bg-zinc-900 cursor-pointer"
            >
              {/* Image */}
              <div className="absolute inset-0">
                <Image
                  src={portfolio.image}
                  alt={portfolio.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  priority={index < 3}
                />
              </div>

              {/* Overlay Gradient */}
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors duration-500" />

              {/* Text */}
              <div className="absolute inset-0 flex items-center justify-center p-6">
                <h2 className="font-editorial text-4xl md:text-5xl lg:text-6xl text-white text-center leading-tight tracking-widest uppercase filter drop-shadow-md">
                  {portfolio.title}
                </h2>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
