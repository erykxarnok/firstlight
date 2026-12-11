import type { Release } from "./types";

/**
 * What the Studio's "Fill Sample" button puts in the form. A fictional
 * release: the video is a copyright-free placeholder from NoCopyrightSounds,
 * the cover a sample photograph via Unsplash, the links platform home pages.
 */
export const studioSample: Omit<Release, "slug"> & { youtubeUrl: string } = {
  type: "music",
  title: "Midnight Echoes",
  artist: "Kaelen Voss",
  releaseDate: "December 2026",
  description:
    "Analog tape warmth meets nocturnal synth arpeggios, recorded live in one take and paired with a 4K visual loop.",
  artworkUrl: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&q=80&fm=jpg",
  youtubeUrl: "https://www.youtube.com/watch?v=J2X5mJ3HDYE",
  youtubeId: "J2X5mJ3HDYE",
  credits: [
    { role: "Artist", name: "Kaelen Voss" },
    { role: "Music & Mix", name: "Mira Chen" },
    { role: "AI Tools", name: "Suno · Runway Gen-3" },
  ],
  links: {
    spotify: "https://open.spotify.com",
    apple: "https://music.apple.com",
    youtube: "https://www.youtube.com/watch?v=J2X5mJ3HDYE",
    instagram: "https://www.instagram.com",
    website: "https://x.com",
  },
  sample: true,
  videoNote: "Placeholder video: a copyright-free track from NoCopyrightSounds.",
};
