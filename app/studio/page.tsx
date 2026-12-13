import type { Metadata, Viewport } from "next";
import { Studio } from "@/components/studio/studio";

export const metadata: Metadata = {
  title: "Studio",
  description: "Shape your release: everything your audience needs to listen, watch, and explore, in one link.",
  alternates: { canonical: "/studio" },
};

export const viewport: Viewport = {
  themeColor: "#f2f3ed",
};

export default function StudioPage() {
  return <Studio />;
}
