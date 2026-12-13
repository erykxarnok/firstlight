import type { Release } from "./types";

/**
 * The built-in sample release, served at /r/all-the-blue-hills and linked
 * from the home page. Edit these values to change it; the page, its metadata
 * and its structured data update together.
 *
 * The film and the people are fictional. The video is a public placeholder
 * and the streaming links point at each platform's home page.
 */

const PLACEHOLDER_VIDEO = "WhWc3b3KhnY"; // "Spring", an open movie by Blender Studio

export const sampleRelease: Release = {
  slug: "all-the-blue-hills",
  type: "film",
  title: "All the Blue Hills",
  artist: "Maren Holt",
  releaseDate: "27 November 2026",
  kind: "Short Film",
  runtime: "17",
  genres: ["Drama", "Nature"],
  description:
    "In the last season before her tower closes, a fire lookout counts the blue hills back into the light, one dawn at a time. A 17-minute short, shot over twelve consecutive dawns, with an original score by Elias Vane.",
  artworkUrl: "/artwork/ridgelines.jpg",
  framing: "still",
  artworkAlt:
    "Layered mountain ridges fading into a pale peach dawn sky, the nearest slope still in shadow.",
  artworkCredit: {
    label: "Sample photograph via Unsplash",
    href: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
  },
  youtubeId: PLACEHOLDER_VIDEO,
  videoLabel: "Official Trailer",
  videoTitle: "Placeholder trailer: Spring, an open movie by Blender Studio (YouTube video player)",
  videoNote: "Placeholder video: Spring by Blender Studio, shown until the official trailer is published.",
  credits: [
    { role: "Written & Directed by", name: "Maren Holt" },
    { role: "Starring", name: "June Okafor" },
    { role: "Produced by", name: "Theo Marchetti" },
    { role: "Director of Photography", name: "Sol Ibarra" },
    { role: "Original Score", name: "Elias Vane" },
    { role: "Sound Design", name: "Noor Saleh" },
    { role: "Production", name: "Firstlight Studio" },
  ],
  links: {
    spotify: "https://open.spotify.com",
    apple: "https://music.apple.com",
    youtube: `https://www.youtube.com/watch?v=${PLACEHOLDER_VIDEO}`,
    instagram: "https://www.instagram.com",
    website: "https://example.com",
  },
  sample: true,
};
