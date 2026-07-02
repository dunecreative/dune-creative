import React from "react";
import Image from "next/image";
import Header from "../../components/Header";

export default function AboutPage() {
  return (
    <main className="relative min-h-screen bg-black select-none">
      <Header />

      <div className="pt-[140px] pb-20 px-6 md:px-10 lg:px-20 max-w-[1920px] mx-auto min-h-screen flex items-center">

        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-24 w-full">

          {/* Left Text Content */}
          <div className="w-full lg:w-1/2 flex flex-col gap-8">
            <h1 className="font-editorial text-5xl md:text-6xl lg:text-7xl text-white leading-[1.1] uppercase tracking-wide max-w-[600px]">
              PHOTOGRAPHER,<br />
              DIRECTOR,<br />
              AND EDUCATOR
            </h1>

            <div className="text-zinc-300 text-base md:text-lg leading-relaxed font-sans max-w-[600px] flex flex-col gap-6">
              <p>
                Specializing in beauty and fashion photography, Sagar is an award winning photographer / director and world renowned photographic educator. Based in New York she has traveled the world shooting for iconic beauty brands and high end editorial publications.
              </p>
              <p>
                Sagar is known for her signature clean, bold, and graphic style. Driven by her passion to be a visual problem solver and her love for creative collaboration, she utilizes her best-in-class crew and production resources to push boundaries and lift her commissioned and personal work.
              </p>
              <p>
                In 2020, Sagar became the first woman to win the Rangefinder Icon of the Year Award.
              </p>
            </div>
          </div>

          {/* Right Image Content */}
          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-[600px] aspect-[4/5]">
              {/* Red Accent Background */}
              <div className="absolute top-0 bottom-0 -left-6 md:-left-10 w-full bg-[#E52D3D]" />

              {/* Portrait Image */}
              <div className="relative w-full h-full bg-zinc-900">
                <Image
                  src="/assets/portrait_fashion.png"
                  alt="Portrait"
                  fill
                  className="object-cover"
                  priority
                />
              </div>
            </div>
          </div>

        </div>

      </div>
    </main>
  );
}
