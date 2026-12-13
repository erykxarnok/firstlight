# Firstlight

**One shareable page for a new song or short film: cover art, the video, every place to listen or watch, and the credits. No sign-up, no database, and the whole page lives inside its link.**

Firstlight is for independent musicians and filmmakers. They are releasing something and need a single link to post in a bio, a story or a message. They fill in a release in the **Studio**, watch a live preview update as they type, and publish. Publishing gives them a link to a finished release page that works on any device.

The interesting part is where the data goes. A published release isn't stored on a server. It's compressed into the link's `#fragment`, which browsers never send to the server. The release page rebuilds it in the visitor's browser.

**Live demo:** [firstlight-kohl.vercel.app](https://firstlight-kohl.vercel.app) · **Sample release:** [/r/all-the-blue-hills](https://firstlight-kohl.vercel.app/r/all-the-blue-hills) · **Repository:** [github.com/erykxarnok/firstlight](https://github.com/erykxarnok/firstlight)

<p>
  <img src="docs/home.jpg" alt="Home: the FIRSTLIGHT wordmark and the headline Your work deserves a spotlight on pale stone, above a vinyl record, a frosted lime glass box and a play button floating on a lime band, with a pale Open Studio button on dark green." width="100%">
</p>
<p>
  <img src="docs/studio.jpg" alt="Studio: the headline Shape your release above a Song and Short Film switch and the song's core details, beside a light live preview of Midnight Echoes by Kaelen Voss with its cover on a vinyl sleeve, a play button, genre chips, the liner note and the lyric highlight." width="66%">
  <img src="docs/release.jpg" alt="Release page on a phone: the FIRSTLIGHT wordmark alone in the top bar above a white card with a mountain-ridge still and a play button, the format line Short Film, 27 November 2026, 17 min, a Sample badge, the title All the Blue Hills, Directed by Maren Holt · Drama · Nature, the description and the buttons Watch on YouTube and Share." width="31%">
</p>

## Contents

- [Key features](#key-features)
- [How it works](#how-it-works)
- [Technical architecture](#technical-architecture)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Project structure](#project-structure)
- [Deployment](#deployment)
- [Accessibility](#accessibility)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Credits](#credits)

## Key features

The app has three screens: **Home** (`/`), the **Studio** (`/studio`) and the public **release page** (`/r/<slug>`).

### Studio

- **Two formats, two drafts.** Song or Short Film, each with its own draft, so switching never loses work. Drafts are saved in the browser as you type and come back after a reload.
- **Core details.** Title and artist (or director) are required. You also pick a release type (Single, EP, Album, Live, Remix, or Short Film, Music Video, Documentary, Animation, AI Film), a release date (songs) or year and runtime (films), a description with a character count, and up to three genres from presets or your own tags.
- **Optional details**, in a collapsible drawer:
  - songs: a lyric highlight, a tracklist (up to 30 tracks, reorderable), the total duration and the label;
  - films: a director's note, festival selections, aspect ratio, language, studio and camera or pipeline.
- **Cover artwork**, four ways: upload a file, drag one onto the card, paste an image address, or use the YouTube video's thumbnail. Songs are square; films choose a 2:3 poster or a 16:9 still.
- **Video.** Paste a YouTube link in any common form (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`, or the bare ID) or a Vimeo link. For a film on Vimeo, the runtime is read from Vimeo's public oEmbed endpoint if the field is empty.
- **Credits and links.** Role and name rows with quick-add chips, plus links for the format's platforms:
  - songs: Spotify, Apple Music, YouTube Music, SoundCloud, Instagram, and X or an official site;
  - films: YouTube, Vimeo, Letterboxd, IMDb, Instagram, and X or an official site.

  Bare domains get `https://`, and anything that isn't a web address is flagged.
- **Live preview** beside the form. On phones it opens as a bottom sheet. **Full Page** opens the real release page from the current draft.
- **Validation** on publish: errors are shown on the field, focus moves to the first problem, and the message says what to do.
- **Publish & Get URL** opens a dialog with a summary, the link and **Copy URL**. **Fill Sample** loads a complete example; **Reset** clears the draft after asking.

### Release page

- One column of cards: the hero (cover, format line, title, byline, description, the main platform button and **Share**), the video, liner notes and tracklist (songs) or director's note and specs (films), production credits, and the platform links.
- **Click-to-load video.** The page shows a still until the visitor presses play, then loads YouTube's privacy-enhanced `youtube-nocookie.com` embed or Vimeo's player with `dnt=1`.
- **Share** opens a dialog with the page's full link, release data included, and **Copy Link**.
- **Honest sample content.** The built-in sample and anything made with **Fill Sample** show a "Sample" badge, a note under the placeholder video, and a "Demo" tag on every link. A link to a platform's home page (for example `https://open.spotify.com`) is tagged "Demo" on any release.

### Home

- A record, glass box and play button drawn in 3D on a `<canvas>`. Drag to tilt it; click, or press Enter or Space, to spin it faster. It holds still under `prefers-reduced-motion`.

### Metadata

- A generated 1200×630 Open Graph card, favicon and app icons, `robots.txt` and `sitemap.xml`.
- The sample release is prerendered with its own Open Graph data and schema.org JSON-LD.
- Release pages made in the Studio are marked `noindex`.

## How it works

```mermaid
flowchart LR
  A[Studio form] -->|every change| B[(localStorage<br/>firstlight_studio_v1)]
  A -->|Publish| C[draftToRelease<br/>clean + cap values]
  C --> D[JSON → deflate-raw → base64url]
  D --> E["/r/slug#z=…"]
  C --> F[(localStorage<br/>firstlight_releases_v1)]
  E -->|visitor opens link| G[Browser reads #fragment]
  G --> H[inflate → JSON → sanitizeRelease]
  H --> I[Release page]
```

1. **Create.** The creator fills in the Studio. Each change updates the live preview and saves the drafts to `localStorage`.
2. **Publish.** Pressing **Publish & Get URL** validates the form and turns the draft into a `Release` object. It then saves a copy in this browser and builds the shareable link.
3. **Share.** The creator copies the link. It holds the whole release, so it opens the same page on any device, with no account and no server lookup.
4. **View.** The server returns the release page's shell. In the browser, the page reads the fragment, decompresses and sanitises it, and renders the release. If the fragment is missing, it falls back to a copy saved in that browser. If there's neither, it explains what's missing.

## Technical architecture

### Next.js App Router

| Route | Rendering |
| --- | --- |
| `/` | Static. The canvas sculpture runs on the client. |
| `/studio` | Static shell. The Studio is a client component that reads its saved drafts after hydration (`useSyncExternalStore`). |
| `/r/all-the-blue-hills` | The built-in sample, prerendered at build time (`generateStaticParams`) with full metadata and JSON-LD. |
| `/r/<any other slug>` | Rendered on request. The server can't see the fragment, so it sends a shell, a `noindex` tag and a tab title made from the slug. The release itself is rendered in the browser. |

The project uses Cache Components (`cacheComponents: true` in [`next.config.ts`](next.config.ts)) and Turbopack. There are no API routes, server actions or environment secrets.

### Release data model

[`content/types.ts`](content/types.ts) defines `Release`, the one shape shared by the sample, the Studio, links and storage:

- identity: `slug`, `type` (`"music"` or `"film"`), `kind`, `title`, `artist`, `releaseDate`, `description`, `genres`;
- the cover: `artworkUrl` (a path in `public/`, a web URL or an uploaded data URL), or a generated `cover` recipe (`{ preset, seed }`), and `framing`;
- the video: `youtubeId` or `vimeoId`, `videoLabel`, `videoNote`;
- songs: `highlight`, `tracks`, `duration`, `label`;
- films: `runtime`, `note`, `laurels`, `specs`;
- `credits`, `links` (keyed by platform) and `sample`.

The Studio works on a richer `Draft` ([`lib/studio-model.ts`](lib/studio-model.ts)) and converts it with `draftToRelease`.

### URL fragment sharing

Everything after `#` stays in the browser: it isn't sent in the HTTP request, so the server never receives or stores release content. [`lib/release.ts`](lib/release.ts) produces two formats:

| Format | Example | Encoding | When |
| --- | --- | --- | --- |
| Compressed | `/r/midnight-echoes#z=dZPdTtwwEIVf…` | JSON → `CompressionStream("deflate-raw")` → base64url | Default (`releaseLink`) |
| Uncompressed | `/r/midnight-echoes#r=eyJzbHVn…` | JSON → UTF-8 → base64url | Browsers without `CompressionStream`, and links rebuilt from a saved copy (`releasePath`) |

Before encoding, empty fields are dropped and uploaded images are removed. The complete Song sample comes to about 900 characters of path and fragment.

### Browser-side reconstruction

[`components/stored-release.tsx`](components/stored-release.tsx) reads `window.location.hash` through `useSyncExternalStore`:

- **`#z=`** is decoded asynchronously with `DecompressionStream`.
- **`#r=`** is decoded directly.

Either way, the result goes through `sanitizeRelease` before it renders. That function:
- caps every string's length;
- keeps only web links (`http(s)`, normalised);
- accepts only safe image sources: `public/` paths, web URLs, and base64 `data:image/…`;
- validates YouTube and Vimeo IDs against strict patterns;
- drops unknown platforms and cover presets.

A hand-edited link therefore can't inject markup or `javascript:` URLs. React escapes all text as usual.

### Browser storage

Two `localStorage` keys, both local to one browser on one device:

| Key | Holds |
| --- | --- |
| `firstlight_studio_v1` | The Song and Film drafts. If an uploaded cover makes them too large to save, they're saved without it. |
| `firstlight_releases_v1` | Up to 30 published releases, newest first. Used as a fallback when a link arrives without its fragment. |

If the browser refuses storage (private mode, full quota), publishing still works; the publish dialog says the copy wasn't saved.

### Uploaded artwork

An uploaded image is scaled in the browser to at most 1400 px on its longest side and stored as a JPEG data URL (quality 0.82). That is far too large for a link, so it is **left out of the shareable URL**:

- other people see the page with an empty cover area;
- the creator's own browser fills the cover back in from its saved copy;
- the publish dialog warns about this.

To share a cover, use an image address or the video thumbnail. A generated cover travels as its recipe (`{ preset, seed }`) and is redrawn on each device.

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Next.js](https://nextjs.org) 16.5 (App Router, Turbopack, Cache Components) |
| UI | React 19.3, TypeScript 5 |
| Styling | [Tailwind CSS](https://tailwindcss.com) 4.3, plus hand-written CSS per screen |
| Icons | [lucide-react](https://lucide.dev) |
| Fonts | Plus Jakarta Sans, Space Grotesk, Instrument Serif, Syne, Unbounded, JetBrains Mono via `next/font/google` |
| Video | YouTube privacy-enhanced embed, Vimeo player |
| Browser APIs | `CompressionStream` / `DecompressionStream`, `localStorage`, Canvas 2D, Clipboard, `<dialog>` |
| Quality | ESLint 9 with `eslint-config-next` (Core Web Vitals and TypeScript rules) |

Runtime dependencies are limited to `next`, `react`, `react-dom` and `lucide-react`.

## Getting started

**Prerequisites:** [Node.js](https://nodejs.org) 20.9 or later (Next.js 16's minimum) and npm. The first build downloads the web fonts from Google Fonts, so it needs internet access.

```bash
git clone https://github.com/erykxarnok/firstlight.git
cd firstlight
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), then **Open Studio** and press **Fill Sample** to see a complete release.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serves the production build (run `npm run build` first) |
| `npm run lint` | ESLint |

**Environment variables.** None are required. `NEXT_PUBLIC_SITE_URL` is optional: it sets the absolute address used for canonical links, the sitemap and social cards. Without it, the app uses Vercel's production domain on Vercel, or `http://localhost:<PORT>` locally.

### Customising content

- **The sample release** at `/r/all-the-blue-hills` is [`content/release.ts`](content/release.ts). Set `sample: false` to remove the Sample badge and Demo tags. Covers in `public/` are optimised with `next/image`; other hosts are shown as plain images.
- **Fill Sample's content** is [`content/studio-sample.ts`](content/studio-sample.ts).
- **Release types, genres and quick credit roles** are in `FORMAT_CONFIG` in [`lib/studio-model.ts`](lib/studio-model.ts).
- **Design tokens** are in the `@theme` block of [`app/globals.css`](app/globals.css). Each screen has its own stylesheet with a class prefix: `home-`, `st-` (Studio) and `rv-` (release page).

## Project structure

```
app/
  page.tsx                 Home
  studio/page.tsx          Studio
  r/[slug]/page.tsx        Release pages: the prerendered sample, or a Studio release read from its link
  layout.tsx               Fonts, global metadata
  opengraph-image.tsx      1200×630 social card, generated at build time
  not-found.tsx            404 page
  robots.ts, sitemap.ts, icon.svg, apple-icon.png, favicon.ico
  globals.css              Tailwind and design tokens
components/
  home/                    Canvas sculpture (sculpture.ts, sculpture-geometry.ts), stage and Open Studio button
  studio/                  studio.tsx (state, validation, publishing), one file per form card,
                           live-preview.tsx, publish-dialog.tsx, studio-fields.tsx, studio.css
  release-view.tsx         Release page layout
  release-interactive.tsx  Client parts: cover play button, video theatre, Share dialog
  stored-release.tsx       Decodes a release from the link or this browser's storage
  release-shell.tsx, message-page.tsx, brand-mark.tsx, cover-image.tsx,
  generated-cover.tsx, platform-icon.tsx, toast.tsx, background-lines.tsx, *.css
content/
  types.ts                 The Release type and platform list
  release.ts               The built-in sample release
  studio-sample.ts         What Fill Sample loads
lib/
  release.ts               Video parsing, URL checks, sanitising, link encoding, storage, JSON-LD
  studio-model.ts          Draft model and draft → Release conversion
  studio-draft.ts          Draft persistence in localStorage
  cover-art.ts             Generated cover drawing
  image.ts                 Resizes uploaded covers
  clipboard.ts             Copy with a fallback
public/artwork/            Sample cover photograph
assets/fonts/              WOFF files used only by the social card renderer (SIL OFL)
docs/                      README screenshots
```

## Deployment

The project deploys to [Vercel](https://vercel.com) without configuration:

1. Push the repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository. Next.js is detected; no build settings or environment variables are needed.
3. Click **Deploy**.

From the command line: `npx vercel` for a preview, `npx vercel --prod` for production.

On Vercel, canonical links, the sitemap and social cards use the project's production domain. On other hosts, set `NEXT_PUBLIC_SITE_URL` (for example `https://www.example.com`). Studio release pages are rendered on request, so the app needs a Node.js server; a static export isn't supported.

## Accessibility

- Semantic landmarks, one `h1` per page, and headed sections.
- Every control is keyboard-operable with a visible focus ring. Format, release type, framing and video heading are native radio groups.
- Dialogs are native `<dialog>` elements: focus stays inside, Escape closes them, and focus returns on close.
- Form fields use `required`, `aria-invalid` and `aria-describedby`. Toasts and confirmations are announced through live regions.
- Touch targets are at least 44 px. Hover effects apply only on devices that can hover.
- `prefers-reduced-motion` stops the sculpture, the record and other animation. Windows forced-colours mode keeps borders and selection states visible.

During development, pages and dialogs were checked with axe-core in Playwright at phone and desktop sizes. Those scripts aren't part of this repository.

## Known limitations

- **No accounts or server storage.** A release exists only in its link and in the creator's browser. Links can't be edited or revoked: editing the draft and publishing again gives a new link, and older links keep their old content.
- **Uploaded covers don't travel.** Other viewers see the page without an uploaded image (see [Uploaded artwork](#uploaded-artwork)).
- **Long links.** A full release is roughly 900–1,000 characters. Some apps truncate or wrap long URLs.
- **Generic social previews.** The release data never reaches the server, so shared Studio links show the site's general Open Graph card rather than the release's cover and title. Search engines don't index them (`noindex`).
- **Content appears after JavaScript runs.** Studio release pages render in the browser; with JavaScript off, they show only an empty loading card.
- **Storage is per browser.** Drafts and saved releases don't sync across devices or browsers, and clearing site data removes them.
- **Platform links are not verified.** The app checks that a link is a valid web address, not that it points to the right release. Videos must allow embedding.
- **No automated tests in the repository.** Quality checks are TypeScript and ESLint.

## Roadmap

Planned, not implemented:

- Optional server storage with short links, which would also enable editing and per-release social cards.
- Image hosting for uploaded covers, so they travel with the release.
- A committed end-to-end and accessibility test suite run in CI.
- Import and export of a release as JSON.

## Credits

- **Sample content.** *All the Blue Hills*, *Midnight Echoes*, *Glass Meridian*, their people and their festivals are fictional. Their streaming links point to each platform's home page and are tagged "Demo".
- **Photographs.** Sample covers via [Unsplash](https://unsplash.com), under the [Unsplash License](https://unsplash.com/license).
- **Placeholder videos**, embedded from YouTube:
  - [*Spring*](https://www.youtube.com/watch?v=WhWc3b3KhnY) by Blender Studio, on the sample release and the film sample;
  - [DEAF KEV – Invincible](https://www.youtube.com/watch?v=J2X5mJ3HDYE) from NoCopyrightSounds, on the song sample.
- **Typefaces.** [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Space Grotesk](https://github.com/floriankarsten/space-grotesk), [Instrument Serif](https://github.com/Instrument/instrument-serif), [Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface), [Unbounded](https://github.com/googlefonts/unbounded) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), under the SIL Open Font License 1.1.
- **Icons.** [Lucide](https://lucide.dev) (ISC License).
