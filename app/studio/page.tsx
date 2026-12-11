import type { Metadata } from "next";
import { StudioForm } from "@/components/studio/studio-form";

export const metadata: Metadata = {
  title: "Studio",
  description: "Add your release details and get a clean shareable link for your song or short film.",
  alternates: { canonical: "/studio" },
};

export default function StudioPage() {
  return <StudioForm />;
}
