import type { ReleaseType } from "./types";
import type { Draft } from "@/lib/studio-model";

/**
 * What the Studio's "Fill Sample" button puts in each format. Both releases
 * are fictional. The videos are copyright-free placeholders (a NoCopyrightSounds
 * track and "Spring", an open movie by Blender Studio), the song's cover is a
 * sample photograph via Unsplash, the film’s is drawn from a cover recipe, and
 * every link is a platform's home page, so the page tags them as demos.
 */
export type StudioSample = Omit<Draft, "detailsOpen" | "slug" | "slugEdited" | "coverInput" | "sample" | "credits" | "tracks"> & {
  credits: { role: string; name: string }[];
  tracks: { title: string; duration: string }[];
};

const songCover = "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&q=80&fm=jpg";

export const studioSamples: Record<ReleaseType, StudioSample> = {
  music: {
    title: "Midnight Echoes",
    creator: "Kaelen Voss",
    kind: "EP",
    date: "December 2026",
    runtime: "",
    description:
      "Analog tape warmth meets nocturnal synth arpeggios, recorded live in one take and paired with a 4K visual loop.",
    genres: ["Electronic", "Synthwave"],
    highlight: "We kept the city humming long after the lights went out.",
    tracks: [
      { title: "Midnight Echoes", duration: "3:42" },
      { title: "Tape Hiss Lullaby", duration: "4:05" },
      { title: "Neon Undertow", duration: "3:58" },
    ],
    duration: "11:45",
    label: "Independent",
    note: "",
    laurels: [],
    aspectRatio: "2.39:1",
    language: "",
    studio: "",
    pipeline: "",
    framing: "poster",
    videoLabel: "Watch Full Film",
    cover: { kind: "image", src: songCover, source: "url" },
    video: "https://www.youtube.com/watch?v=J2X5mJ3HDYE",
    videoNote: "Placeholder video: a copyright-free track from NoCopyrightSounds.",
    credits: [
      { role: "Artist", name: "Kaelen Voss" },
      { role: "Music & Mix", name: "Mira Chen" },
      { role: "AI Tools", name: "Suno · Runway Gen-3" },
    ],
    links: {
      spotify: "https://open.spotify.com",
      apple: "https://music.apple.com",
      ytmusic: "https://music.youtube.com",
      soundcloud: "https://soundcloud.com",
      instagram: "https://www.instagram.com",
      website: "https://x.com",
    },
  },
  film: {
    title: "Glass Meridian",
    creator: "Kabir Mehta",
    kind: "Short Film",
    date: "2026",
    runtime: "11",
    description:
      "On the last night before a coastal observatory goes dark, a lone archivist picks up a signal recorded ten years from now.",
    genres: ["Sci-Fi", "Noir", "Drama"],
    highlight: "",
    tracks: [],
    duration: "",
    label: "",
    note: "Shot along quiet coastal cliffs, letting silence and sodium-vapour light carry as much weight as the dialogue.",
    laurels: ["Saltmarsh Shorts 2026", "Coastal Light Festival"],
    aspectRatio: "2.39:1",
    language: "English / Hindi",
    studio: "Low Tide Collective",
    pipeline: "Digital cinema, custom grade",
    framing: "poster",
    videoLabel: "Official Trailer",
    cover: { kind: "generated", preset: "prism", seed: 3 },
    video: "https://www.youtube.com/watch?v=WhWc3b3KhnY",
    videoNote: "Placeholder video: Spring by Blender Studio, standing in for the film.",
    credits: [
      { role: "Director", name: "Kabir Mehta" },
      { role: "Cinematography", name: "Rhea Verma" },
      { role: "Sound & Score", name: "Ana Ferreira" },
    ],
    links: {
      youtube: "https://www.youtube.com",
      vimeo: "https://vimeo.com",
      letterboxd: "https://letterboxd.com",
      imdb: "https://www.imdb.com",
      instagram: "https://www.instagram.com",
      website: "https://x.com",
    },
  },
};
