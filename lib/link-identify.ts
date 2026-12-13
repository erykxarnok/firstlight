/** Which music or film service a pasted link belongs to. No network: safe on the client. */

export type Service =
  | { source: "YouTube" | "YouTube Music"; id: string }
  | { source: "Vimeo"; id: string }
  | { source: "Spotify"; type: "track" | "album"; id: string }
  | { source: "Apple Music"; country: string; songId?: string; albumId?: string }
  | { source: "SoundCloud"; path: string }
  | { source: "IMDb"; id: string }
  | { source: "Letterboxd"; path: string };

const hostIs = (host: string, domain: string) => host === domain || host.endsWith(`.${domain}`);

/** Which service a pasted link belongs to, or null when it is none we read. */
export function identify(input: string): Service | null {
  const value = input.trim();
  if (!value || value.length > 2000) return null;
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  const parts = url.pathname.split("/").filter(Boolean);
  const ytId = (id: string | null | undefined) => (id && /^[\w-]{11}$/.test(id) ? id : null);

  if (host === "youtu.be") {
    const id = ytId(parts[0]);
    return id ? { source: "YouTube", id } : null;
  }
  if (hostIs(host, "youtube.com") || host === "youtube-nocookie.com" || host === "www.youtube-nocookie.com") {
    const source = host === "music.youtube.com" ? "YouTube Music" : "YouTube";
    const id =
      ytId(url.searchParams.get("v")) ??
      (["embed", "shorts", "live", "v"].includes(parts[0] ?? "") ? ytId(parts[1]) : null);
    return id ? { source, id } : null;
  }
  if (hostIs(host, "vimeo.com")) {
    const id = parts.find((part) => /^\d{5,12}$/.test(part));
    return id ? { source: "Vimeo", id } : null;
  }
  if (host === "open.spotify.com") {
    const rest = parts[0]?.startsWith("intl-") ? parts.slice(1) : parts;
    const [type, id] = rest;
    if ((type === "track" || type === "album") && id && /^[A-Za-z0-9]{22}$/.test(id)) return { source: "Spotify", type, id };
    return null;
  }
  if (host === "music.apple.com" || host === "itunes.apple.com") {
    const country = /^[a-z]{2}$/.test(parts[0] ?? "") ? parts[0]! : "us";
    const numeric = (part: string | undefined) => (part && /^\d{4,14}$/.test(part) ? part : undefined);
    const kindIndex = parts.findIndex((part) => part === "album" || part === "song");
    if (kindIndex < 0) return null;
    const last = parts[parts.length - 1]?.replace(/^id/, "");
    const id = numeric(last);
    if (!id) return null;
    if (parts[kindIndex] === "song") return { source: "Apple Music", country, songId: id };
    const songId = numeric(url.searchParams.get("i") ?? undefined);
    return { source: "Apple Music", country, albumId: id, songId };
  }
  if (host === "soundcloud.com" || host === "www.soundcloud.com" || host === "m.soundcloud.com") {
    // An artist and a track (or a set): soundcloud.com/artist/track.
    if (parts.length < 2 || parts.length > 3) return null;
    if (!parts.every((part) => /^[\w-]{1,100}$/.test(part))) return null;
    return { source: "SoundCloud", path: parts.join("/") };
  }
  if (hostIs(host, "imdb.com")) {
    const id = parts.find((part) => /^tt\d{5,10}$/.test(part));
    return id ? { source: "IMDb", id } : null;
  }
  if (host === "letterboxd.com" || host === "www.letterboxd.com") {
    if (parts[0] !== "film" || !parts[1] || !/^[\w-]{1,120}$/.test(parts[1])) return null;
    return { source: "Letterboxd", path: `film/${parts[1]}` };
  }
  return null;
}

