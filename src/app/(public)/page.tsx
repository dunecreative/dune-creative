import type { Metadata } from "next";
import HeaderWrapper from "@/components/HeaderWrapper";
import HomePageClient from "@/components/HomePageClient";

import {
  DEFAULT_CONTENT,
  getSectionContent,
  type HomeBackgroundContent,
  type HomeHeroContent,
  type SeoContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>("home", "seo", DEFAULT_CONTENT.home.seo);
  return { title: seo.title, description: seo.description };
}

export default async function HomePage() {
  const [hero, background] = await Promise.all([
    getSectionContent<HomeHeroContent>("home", "hero", DEFAULT_CONTENT.home.hero),
    getSectionContent<HomeBackgroundContent>(
      "home",
      "background",
      DEFAULT_CONTENT.home.background
    ),

  ]);


  return (
    <>
      <HeaderWrapper />
      <HomePageClient hero={hero} background={background} />
    </>
  );
}

