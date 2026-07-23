import { Metadata } from "next";
import { Suspense } from "react";
import GalleryLoginForm from "./GalleryLoginForm";

export const metadata: Metadata = {
  title: "Client Gallery Access | Dune Creative",
  description: "Secure login for client galleries.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function GalleryAccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center"><div className="text-zinc-500 text-xs font-bold uppercase tracking-widest">Loading...</div></div>}>
      <GalleryLoginForm />
    </Suspense>
  );
}
