import type { Release } from "./types";

/**
 * Everything the page says lives here. Change a value, save, and every
 * section, the metadata, the share text and the social card update together.
 *
 * The content below is a sample release: the film, people and studio are
 * fictional, the trailer slot uses a public placeholder video, and the
 * streaming links point at each platform's home page.
 */

const YOUTUBE_ID = "WhWc3b3KhnY";

export const release: Release = {
  studio: {
    name: "Firstlight",
    legalName: "Firstlight Studio",
    closingStatement: "Made in the dark. Released at first light.",
  },

  type: "film",
  catalogNumber: "FL–007",
  isSample: true,

  title: "All the Blue Hills",
  titleEmphasis: "Blue Hills",
  creator: {
    name: "Maren Holt",
    role: "Writer & Director",
    bio: "Maren Holt is a writer and director working between documentary and fiction. Her films favour long takes, natural light and the small rituals people build around solitude. *All the Blue Hills* is her second short, following *Saltwater Hours* (2024).",
  },
  releaseDate: "2026-11-27",

  logline:
    "In the last season before her tower closes, a fire lookout counts the blue hills back into the light, one dawn at a time.",
  synopsis: [
    "For thirty-one summers, Ada Wren has climbed Kestrel Tower before sunrise to watch the ridges surface from the dark. She knows each of them by name — names she pencilled onto the window frames in her first year and has never needed to read since. This is her final season. In the autumn, the tower closes for good.",
    "Shot over twelve consecutive dawns on location, *All the Blue Hills* is a quiet portrait of attention and of letting go: the patience it takes to watch a landscape, and the courage it takes to finally look away. Elias Vane’s score, built from field recordings made inside the tower, carries the film from the last of the night into first light.",
  ],
  quote: {
    text: "Ada’s whole job is to pay attention. I wanted the film to ask the same of its audience.",
    attribution: "Maren Holt",
  },
  facts: [
    { label: "Runtime", value: "17 min", featured: true },
    { label: "Original score", value: "Elias Vane", featured: true },
    { label: "Format", value: "4K · 1.85:1 · 5.1" },
    { label: "Language", value: "English" },
  ],
  listenIntro:
    "Elias Vane’s original score is out now. Stream it, watch the trailer and follow the film as it travels.",

  artwork: {
    src: "/artwork/ridgelines.jpg",
    alt: "Layered mountain ridges fading into a pale peach dawn sky, the nearest slope still in shadow.",
    focus: "50% 42%",
    credit: {
      label: "Sample photograph via Unsplash",
      href: "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429",
    },
  },

  video: {
    youtubeId: YOUTUBE_ID,
    title: "Placeholder trailer: Spring, an open movie by Blender Studio (YouTube video player)",
    note: "Placeholder video: Spring by Blender Studio, shown until the official trailer is published.",
  },

  credits: [
    { role: "Written & Directed by", name: "Maren Holt" },
    { role: "Starring", name: "June Okafor" },
    { role: "Produced by", name: "Theo Marchetti" },
    { role: "Director of Photography", name: "Sol Ibarra" },
    { role: "Edited by", name: "Ines Albrecht" },
    { role: "Original Score", name: "Elias Vane" },
    { role: "Sound Design", name: "Noor Saleh" },
    { role: "Colour & Visual Effects", name: "Kaito Mori" },
    { role: "Production", name: "Firstlight Studio" },
  ],

  links: [
    {
      platform: "Spotify",
      description: "Original score",
      action: "Listen",
      href: "https://open.spotify.com",
      demo: true,
    },
    {
      platform: "Apple Music",
      description: "Original score",
      action: "Listen",
      href: "https://music.apple.com",
      demo: true,
    },
    {
      platform: "YouTube",
      description: "Trailer",
      action: "Watch",
      href: `https://www.youtube.com/watch?v=${YOUTUBE_ID}`,
      demo: true,
    },
    {
      platform: "Instagram",
      description: "Stills & behind the scenes",
      action: "Follow",
      href: "https://www.instagram.com",
      demo: true,
    },
    {
      platform: "Official website",
      description: "Firstlight Studio",
      action: "Visit",
      href: "https://example.com",
      demo: true,
    },
  ],
};
