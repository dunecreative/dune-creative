import type { Metadata } from "next";
import React from "react";
import HeaderWrapper from "@/components/HeaderWrapper";
import Link from "next/link";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type SeoContent,
  type ServicesAddonsContent,
  type ServicesCtaContent,
  type ServicesIntroContent,
  type ServicesPackagesContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>(
    "services",
    "seo",
    DEFAULT_CONTENT.services.seo
  );
  return { title: seo.title, description: seo.description };
}

export default async function ServicesPage() {
  const [intro, packagesContent, addonsContent, cta] = await Promise.all([
    getSectionContent<ServicesIntroContent>(
      "services",
      "intro",
      DEFAULT_CONTENT.services.intro
    ),
    getSectionContent<ServicesPackagesContent>(
      "services",
      "packages",
      DEFAULT_CONTENT.services.packages
    ),
    getSectionContent<ServicesAddonsContent>(
      "services",
      "addons",
      DEFAULT_CONTENT.services.addons
    ),
    getSectionContent<ServicesCtaContent>("services", "cta", DEFAULT_CONTENT.services.cta),
  ]);

  const headingParts = intro.heading.split("&").map((s) => s.trim());

  return (
    <main className="relative min-h-screen bg-black text-white select-none">
      <HeaderWrapper />

      <section className="pt-[160px] pb-20 px-6 md:px-10 lg:px-20 max-w-[1400px] mx-auto text-center">
        <p className="text-xs font-semibold tracking-[0.3em] text-gold uppercase mb-6">
          {intro.eyebrow}
        </p>
        <h1 className="font-editorial text-5xl md:text-7xl lg:text-8xl leading-none uppercase tracking-tight mb-8">
          {headingParts[0]}
          {headingParts.length > 1 && (
            <>
              {" "}&amp; <br className="hidden md:block" />
              {headingParts.slice(1).join(" & ")}
            </>
          )}
        </h1>
        <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed font-sans">
          {intro.subtext}
        </p>
      </section>

      <section className="px-6 md:px-10 lg:px-20 max-w-[1400px] mx-auto pb-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 items-stretch">
          {packagesContent.packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative flex flex-col border p-8 lg:p-10 transition-all duration-300 hover:border-white/30 ${
                pkg.featured
                  ? "bg-white/5 border-gold"
                  : "bg-white/[0.02] border-white/10"
              }`}
            >
              {pkg.featured && (
                <span className="absolute -top-3 left-8 bg-gold text-black text-[10px] font-bold tracking-widest uppercase px-3 py-1">
                  Most Popular
                </span>
              )}

              <h2 className="font-editorial text-2xl lg:text-3xl uppercase mb-4 leading-tight">
                {pkg.title}
              </h2>
              <p className="text-zinc-300 text-sm font-sans leading-relaxed flex-1 mb-8">
                {pkg.description}
              </p>
              <div className="mt-auto mb-8 border-t border-white/10 pt-6">
                <span className="font-editorial text-4xl lg:text-5xl">{pkg.price}</span>
              </div>

              <Link
                href="/contact"
                className={`text-center text-xs font-bold tracking-widest uppercase py-4 px-8 border transition-all duration-300 ${
                  pkg.featured
                    ? "border-gold text-gold hover:bg-gold hover:text-black"
                    : "border-white/20 text-white hover:bg-white hover:text-black"
                }`}
              >
                {pkg.ctaLabel || (pkg.featured ? "Book Now" : "Get Started")}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {addonsContent.addons.length > 0 && (
        <section className="px-6 md:px-10 lg:px-20 max-w-[1400px] mx-auto pb-24">
          <h2 className="font-editorial text-3xl md:text-4xl uppercase tracking-widest mb-10 text-center">
            Add-Ons
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {addonsContent.addons.map((addon) => (
              <div
                key={addon.id}
                className="flex items-start justify-between gap-4 p-6 border border-white/8 hover:border-white/20 transition-colors duration-300 bg-white/[0.02]"
              >
                <div>
                  <p className="font-semibold text-sm tracking-wide text-white mb-1">
                    {addon.name}
                  </p>
                  <p className="text-xs text-zinc-500 font-sans">{addon.detail}</p>
                </div>
                <span className="text-gold font-editorial text-lg shrink-0">
                  {addon.price}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="px-6 md:px-10 lg:px-20 max-w-[1400px] mx-auto pb-28 text-center">
        <div className="border border-white/10 p-12 md:p-20 bg-white/[0.02]">
          <p className="text-xs font-semibold tracking-[0.3em] text-gold uppercase mb-4">
            {cta.eyebrow}
          </p>
          <h3 className="font-editorial text-4xl md:text-5xl uppercase tracking-wide mb-6">
            {cta.heading}
          </h3>
          <p className="text-zinc-400 max-w-xl mx-auto mb-10 font-sans leading-relaxed">
            {cta.subtext}
          </p>
          <Link
            href="/contact"
            className="inline-block text-xs font-bold tracking-widest uppercase py-4 px-12 border border-white text-white hover:bg-white hover:text-black transition-all duration-300"
          >
            {cta.buttonLabel}
          </Link>
        </div>
      </section>
    </main>
  );
}
