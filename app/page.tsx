import type { Viewport } from "next";
import { HomeStage } from "@/components/home/home-stage";
import { sampleRelease } from "@/content/release";

export const viewport: Viewport = {
  themeColor: "#eff1eb",
  // The stage runs under the notch and the home indicator; its padding keeps the content clear.
  viewportFit: "cover",
};

export default function HomePage() {
  return <HomeStage sampleHref={`/r/${sampleRelease.slug}`} />;
}
