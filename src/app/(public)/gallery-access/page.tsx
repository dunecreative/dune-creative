import { Metadata } from "next";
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
  return <GalleryLoginForm />;
}
