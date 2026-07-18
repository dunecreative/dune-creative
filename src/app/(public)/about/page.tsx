import type { Metadata } from "next";
import React from "react";
import HeaderWrapper from "@/components/HeaderWrapper";
import {
  DEFAULT_CONTENT,
  getSectionContent,
  type AboutBioContent,
  type AboutMediaContent,
  type SeoContent,
} from "@/lib/page-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getSectionContent<SeoContent>("about", "seo", DEFAULT_CONTENT.about.seo);
  return { title: seo.title, description: seo.description };
}

export default async function AboutPage() {
  const [bio, media] = await Promise.all([
    getSectionContent<AboutBioContent>("about", "bio", DEFAULT_CONTENT.about.bio),
    getSectionContent<AboutMediaContent>("about", "media", DEFAULT_CONTENT.about.media),
  ]);


  const headingLines = bio.heading.split("\n").filter(Boolean);
  const paragraphs = bio.body.split(/\n\n+/).filter(Boolean);

  return (
    <main className="relative min-h-screen bg-black select-none">
      <HeaderWrapper />

      <div className="pt-[140px] pb-20 px-6 md:px-10 lg:px-20 max-w-[1920px] mx-auto min-h-screen flex items-center">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 w-full">
          <div className="w-full lg:w-1/2 flex flex-col gap-8">
            <h1 className="font-editorial text-5xl md:text-6xl lg:text-7xl text-white leading-[1.1] uppercase tracking-wide max-w-[600px]">
              {headingLines.map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < headingLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h1>

            <div className="text-zinc-300 text-base md:text-lg leading-relaxed font-sans max-w-[600px] flex flex-col gap-6">
              {paragraphs.map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>

          </div>

          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[600px] aspect-[4/5]">
              <div
                className="absolute top-0 bottom-0 -left-6 md:-left-10 w-full"
                style={{ backgroundColor: media.accentColor }}
              />
              <div className="relative w-full h-full bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={media.portraitUrl}
                  alt="Portrait"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
