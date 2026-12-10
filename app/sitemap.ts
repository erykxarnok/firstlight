import type { MetadataRoute } from "next";
import { sampleRelease } from "@/content/release";
import { getSiteUrl } from "@/lib/release";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = getSiteUrl();
  const url = (path: string) => new URL(path, site).toString();
  return [
    { url: url("/"), changeFrequency: "monthly", priority: 1 },
    { url: url("/studio"), changeFrequency: "monthly", priority: 0.8 },
    { url: url(`/r/${sampleRelease.slug}`), changeFrequency: "monthly", priority: 0.6 },
  ];
}
