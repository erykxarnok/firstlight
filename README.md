# Firstlight

**Your work deserves a spotlight.** Firstlight turns a new song or short film into one clean, shareable page: cover art, the video, every place to listen or watch, and the credits.

It has three screens:

- **Home** (`/`) is a full-screen welcome: the headline, a 3D record you can tilt and spin, and **Open Studio**, which takes you to the Studio.
- **Studio** (`/studio`) is a workbench for the release's details, with a live preview beside it. **Publish & Get URL** gives you a link to the finished page and a QR code for it.
- **Release page** (`/r/<slug>`) is the public page that people see, on a light stone (Alabaster) palette.

There is no database and no sign-in. A published page travels inside its own link (see [How release links work](#how-release-links-work)), so every link works on any device. The only server code is the Studio's link lookup, which reads a service's public details and keeps nothing.

<p>
  <img src="docs/home.jpg" alt="Home: the FIRSTLIGHT wordmark and the headline Your work deserves a spotlight on pale stone, above a vinyl record, a frosted lime glass box and a play button floating on a lime band, with a pale Open Studio button on dark green." width="100%">
</p>
<p>
  <img src="docs/studio.jpg" alt="Studio: the headline Shape your release above a Song and Short Film switch and the song's core details, beside a light live preview of Midnight Echoes by Kaelen Voss with its cover on a vinyl sleeve, a play button, genre chips and a teaser strip." width="66%">
  <img src="docs/release.jpg" alt="Release page on a phone: the FIRSTLIGHT wordmark alone in the top bar above a white card with a mountain-ridge still and a play button, the format line Short Film, 27 November 2026, 17 min, a Sample badge, the title All the Blue Hills, Directed by Maren Holt · Drama · Nature, the description and the buttons Watch on YouTube and Share &amp; QR." width="31%">
</p>

## Features

**Home**

- The FIRSTLIGHT wordmark: FIRST in Syne, LIGHT in Unbounded with a slow lime sheen, above a thin beam that widens on hover.
- The headline in Plus Jakarta Sans, with "spotlight" in Instrument Serif italic and a lime underline.
- A record sculpture drawn in 3D on a canvas: a vinyl, a frosted glass box and a play button. Drag it to tilt it; click it, or press Enter or Space, to spin it faster. Clicking the wordmark straightens it.
- The sculpture stops animating while you are on another page, and holds still under `prefers-reduced-motion`.
- **Open Studio** goes straight to the Studio, with a ripple where you pressed it.

**Studio**

- **Start from a link.** Paste a song, album, video or film link and press **Fill details**; a pasted link is read straight away. The Studio fills in what that service shares publicly, and you change or add the rest:

  | Link | What it can fill |
  | --- | --- |
  | Apple Music (song or album) | Title, artist, release date, genre, Single/EP/Album, cover, duration, and an album's tracklist |
  | Spotify (track or album) | Title, cover, and where the page shares them, artist, year and duration |
  | SoundCloud | Title, artist, cover, description |
  | YouTube, YouTube Music | Title and cover. For songs, the artist from "Artist - Title" or the channel. For films, the title without "Official Trailer"; the channel isn't used as the director, because it is often the distributor |
  | Vimeo | Title, creator, cover, date, runtime, description |
  | IMDb, Letterboxd | Title, director, year, runtime, genres, description, poster, where the page shares them |

  Only empty fields are filled; anything you typed is kept, and the result line says which fields came from the link and which were yours. A sample draft counts as empty. The link itself goes where it belongs: the video field, or that platform's link. A music service switches the Studio to Song, and IMDb or Letterboxd to Short Film. **Undo** puts the draft back as it was. Nothing is invented: a field the service doesn't share stays empty.

  The lookup runs on the server at `/api/lookup`. It accepts only links from these services and contacts only their official public addresses: oEmbed for YouTube, Vimeo, Spotify and SoundCloud, Apple's iTunes lookup API, and the public film pages of IMDb and Letterboxd. Redirects are re-checked, answers are size-capped and time out after 7 seconds, and every value is cleaned and length-capped. If a service refuses or shares nothing, the Studio says so and you fill the details in yourself.
- **Two formats, two drafts.** Choose Song or Short Film. Each keeps its own draft, so switching back and forth loses nothing. Drafts are kept in this browser, so a reload or a later visit picks up where you left off. **Reset** clears the current draft, after asking.
- **Core details.** Title and artist (or director) are required. A missing one is flagged on the field, and the cursor jumps to the first problem. There is also a release type (Single, EP, Album… or Short Film, Documentary, Animation…) and a description with a character count:
  - Songs get a release date, with quick chips for **Out Now**, the current month and **Upcoming**.
  - Films get a release year and a runtime.
  - Pick up to three genres from the chips, or add your own tags.
- **Optional details**, in a drawer that shows how many are filled:
  - for songs, a lyric highlight, a tracklist (up to 30 tracks, reorderable), the total duration and the label;
  - for films, a director's note, festival selections and laurels, aspect ratio, language, production studio and camera or pipeline.
- **Cover artwork**, added in one of four ways:
  - upload a file;
  - drag one onto the card;
  - paste an image address;
  - **Use YouTube Cover**, which uses the YouTube video's thumbnail.

  **Remove** clears it. Songs use a square cover. Films choose a 2:3 poster or a 16:9 still. Uploads are scaled down in the browser before they are stored.
- **Video.** Paste a YouTube link in any common form (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`, or the bare 11-character ID) or a Vimeo link. A strip confirms the video it found and offers **Use as Cover**. Films choose the section's heading, **Watch Full Film** or **Official Trailer**. For a Vimeo film, the Studio asks Vimeo for the runtime and fills it in if the field is empty; if Vimeo can't say, it asks you to add it.
- **Credits.** Starter rows for the format, **Add Credit**, and quick chips for common roles. Rows without both a role and a name are left out.
- **Links** for the format's platforms:
  - songs: Spotify, Apple Music, YouTube Music, SoundCloud, Instagram, and X or an official site;
  - films: YouTube, Vimeo, Letterboxd, IMDb, Instagram, and X or an official site.

  Bare domains get `https://`; anything that isn't a web address is flagged.
- **Live preview.** A card that updates as you type: the cover on a record and sleeve (or in a film frame), the title and genres, the video, the story, a lyric or director's quote, laurels, a facts row whose cells open the tracklist, credits, details or specs, and the links. Its play buttons set the preview's motion going; they make no sound. Before a title or name is typed it shows stand-ins. On a phone, the **Live Preview** button opens it as a sheet that a swipe down closes.
- **Full Page ↗** opens the release page as it stands now; the browser's Back button brings you back to the same draft.
- **Page address.** It follows the title, and you can edit it. **Copy** copies a working link to the page.
- **Fill Sample** fills in a complete example song or film. If the draft holds your own work, it asks first.
- **Publish & Get URL** opens a "Live on Firstlight" dialog:
  - a summary with the cover, title and name;
  - the link, with **Copy URL**;
  - a QR code that opens the page, with **Download QR PNG** (about 1200 pixels, for posters and stories);
  - **Open Release Page** and **Keep Editing**.

  The draft stays as it is, so you can change something and publish again.

**Release page**

One centred column of white cards on pale stone, under a top bar that holds the FIRSTLIGHT wordmark alone.

- **Hero.**
  - The cover: a square sleeve with a record behind it for songs, and a 16:9 still or a 2:3 poster for films. When there is a video, a play button sits in its middle.
  - A format line, such as "Song · EP · December 2026" or "Short Film · 2026 · 11 min", and a "Sample" badge on samples.
  - The title, then the artist (or "Directed by …") and the genres on one line, then the description.
  - Pressing the cover's play button starts the video in the theatre below and slides the record out from its sleeve.
  - The main link's button (for example **Listen on Spotify**, or **Watch on YouTube** for a film) and **Share & QR**, which shows the link with **Copy Link**, a QR code and **Download QR PNG**.
- **Theatre**, when there is a video. It shows the video's still with a play button; pressing it loads the player. YouTube uses its privacy-enhanced `youtube-nocookie.com` embed, and Vimeo its player with do-not-track.
- **Songs** add a "Liner Notes & Tracklist" card: the lyric highlight as a quote, the tracklist, and the duration and label. **Films** add a "Director's Note" card, with the specs and festival selections as small chips.
- **Production Credits**, one row per credit.
- **Listen & Connect** (or **Watch & Connect**): a two-column grid of links. Each opens in a new tab.
- The footer: "Built with FIRSTLIGHT".

**Sample content is always labelled.** The built-in sample and anything made with **Fill Sample** show a "Sample" badge, a note under the placeholder video and a "Demo" tag on every link. Typing your own title, name or video makes the draft yours, and the badge and note go. A link to a platform's home page (for example `https://open.spotify.com`) also gets the "Demo" tag on any release, so a placeholder is never mistaken for the real thing.

**Search and social.** The home page and Studio share a generated Open Graph card: the home page's headline beside its record sculpture, drawn from the same geometry as the canvas. The sample release page uses its cover art as the card and adds schema.org data, genres included. The app also generates the favicon and app icons, `robots.txt` and `sitemap.xml`. Pages made in the Studio are marked `noindex`.

## Built with

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components)
- React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Lucide](https://lucide.dev) icons
- YouTube's privacy-enhanced embed and Vimeo's player
- [uqr](https://github.com/unjs/uqr) for QR codes
- Plus Jakarta Sans, Space Grotesk, Instrument Serif, Syne, Unbounded and JetBrains Mono, loaded through `next/font`

There are no other runtime dependencies.

## Getting started

You need [Node.js](https://nodejs.org) 20.9 or later.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The page reloads as you edit.

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server with hot reload |
| `npm run build` | Production build |
| `npm start` | Serves the production build (run `npm run build` first) |
| `npm run lint` | ESLint, with the Next.js and accessibility rules |

## How release links work

Firstlight has no server-side storage. When you publish, the Studio does three things:

1. It cleans the release data. It trims text, caps lengths, checks the video ID and keeps only `http(s)` links and images.
2. It compresses the data with the browser's built-in deflate (`CompressionStream`) and puts it in the link's fragment as base64url: `/r/midnight-echoes#z=…`.
3. It saves a copy in the browser's `localStorage`.

The part after `#` never reaches a server. The release page decodes it in the visitor's browser and cleans it again before showing it, so a hand-made link cannot inject markup or `javascript:` URLs. If a link arrives without its data, the page uses the copy saved in that browser. With neither, it explains what is missing.

Links made before compression was added (`#r=`, plain base64url JSON) still open. A browser without `CompressionStream` publishes in that older form.

The QR code holds the same link. If a release has so much text that its link won't fit in a QR code, the dialog says so; the link itself still works.

Three things follow from this design:

- **Uploaded covers stay on your device.** An uploaded image is too large to carry in a link, so other people see the page without it; the publish dialog says so. To share a cover, paste an image address or use the video's thumbnail.
- **Generated covers travel.** A generated cover (the film sample uses one) is stored as its style and seed and redrawn on each device, so it costs the link a few bytes.
- **Links are long.** They contain the whole page: the full song sample comes to about 900 characters. Use a link shortener if you need a short one.

To store releases on a server instead, replace `releaseLink`, `releasePath`, `storeRelease` and `readStoredReleases` in [`lib/release.ts`](lib/release.ts) with calls to your own API.

## Customising

### The sample release

The page at `/r/all-the-blue-hills` comes from **[`content/release.ts`](content/release.ts)**. It is rendered on the server with full metadata. [`content/types.ts`](content/types.ts) documents each field.

| Field | What it controls |
| --- | --- |
| `slug` | The page address, `/r/<slug>`. |
| `type` | `"film"` or `"music"`. Switches the cover framing, the page's labels and the metadata type. |
| `kind` | The release type in the format line, for example `"EP"` or `"Short Film"`. |
| `title`, `artist`, `releaseDate`, `description` | The text on the page. `releaseDate` is free text, for example `"27 November 2026"`. |
| `genres` | Up to three genre chips. |
| `artworkUrl`, `artworkAlt`, `artworkCredit` | The cover: a file in `public/` (for example `/artwork/ridgelines.jpg`) or an `https` URL, its alt text, and an optional photo credit shown under it. |
| `cover` | Instead of an image, a generated cover: `{ preset: "eclipse" \| "noir" \| "solar" \| "prism", seed }`. |
| `framing` | For films, `"poster"` (2:3) or `"still"` (16:9). Songs are always square. |
| `youtubeId` or `vimeoId`, `videoTitle`, `videoLabel`, `videoNote` | The video: the 11-character YouTube ID (from `watch?v=WhWc3b3KhnY`, it is `WhWc3b3KhnY`) or a Vimeo ID, the player's accessible name, the section heading and an optional caption. The video's owner must allow embedding. |
| `highlight`, `tracks`, `duration`, `label` | Songs: the lyric highlight, the tracklist (`{ title, duration }`), the total duration and the label. |
| `runtime`, `note`, `laurels`, `specs` | Films: the runtime in minutes, the director's note, festival selections, and `{ aspectRatio, language, studio, pipeline }`. |
| `credits` | Role and name pairs, in billing order. |
| `links` | Any of `spotify`, `apple`, `ytmusic`, `youtube`, `soundcloud`, `vimeo`, `letterboxd`, `imdb`, `instagram`, `website`. Leave one out to hide its card. |
| `sample` | Shows the "Sample" badge and tags every link "Demo". Set it to `false` for a real release. |

Covers in `public/` go through `next/image`. A hosted cover is shown as is; to optimise hosted images too, add their host to `images.remotePatterns` in [`next.config.ts`](next.config.ts).

### Fill Sample

What **Fill Sample** puts in the Studio, one release per format, is in [`content/studio-sample.ts`](content/studio-sample.ts). The format's release types, genres and quick credit roles are in `FORMAT_CONFIG` in [`lib/studio-model.ts`](lib/studio-model.ts).

### Look and feel

Colours, radii, shadows and animations shared by the site are design tokens in the `@theme` block of [`app/globals.css`](app/globals.css):

- sage `#d4e4c8`
- stone `#ecece6`
- forest `#132215`
- lime `#b8ff1a`

The same file holds a few shared classes, such as `.sheet`, `.badge` and `.btn-pill`. The typefaces are set in [`app/layout.tsx`](app/layout.tsx).

Each screen has its own palette and styles:

- **Home**: [`components/home/home.css`](components/home/home.css), with classes starting `home-`. The sculpture's shape and resting pose are in [`components/home/sculpture-geometry.ts`](components/home/sculpture-geometry.ts), which both the canvas and the social card use.
- **Studio**: [`components/studio/studio.css`](components/studio/studio.css), with classes starting `st-`. Its tokens (obsidian `#0c1a11`, lime `#c4ff3a` and the stone canvas) are at the top.
- **Release page**, plus the 404 and "release not found" pages: [`components/release.css`](components/release.css), with classes starting `rv-`. Its Alabaster palette is a set of variables at the top.

The FIRSTLIGHT wordmark in every page's top bar and footer is one component, [`components/brand-mark.tsx`](components/brand-mark.tsx), styled in [`components/brand-mark.css`](components/brand-mark.css) to match the home page's.

Generated covers are drawn in [`lib/cover-art.ts`](lib/cover-art.ts).

## Project structure

```
app/
  page.tsx                Home
  studio/page.tsx         Studio
  r/[slug]/page.tsx       Release pages: the sample is prerendered, others read their link
  api/lookup/route.ts     Reads a song or film link's public details for the Studio
  layout.tsx              Fonts, metadata, background lines
  globals.css             Design tokens and shared classes
  opengraph-image.tsx     1200×630 social card, generated at build time
  not-found.tsx           404 page
  icon.svg, favicon.ico, apple-icon.png, robots.ts, sitemap.ts
components/
  home/                   Home stage, canvas sculpture, Open Studio button and their styles
  studio/
    studio.tsx            The Studio: drafts, validation, publishing, layout
    link-start-card.tsx   "Start from a link": paste a link, fill the draft, undo
    details-card.tsx, cover-card.tsx, video-card.tsx, credits-card.tsx, links-card.tsx
    live-preview.tsx      The preview stage and the phone's preview sheet
    publish-dialog.tsx    The "live" dialog with the link and QR code
    studio-fields.tsx     Shared field, error and radio-chip pieces
    studio.css
  brand-mark.tsx          The FIRSTLIGHT wordmark used in every top bar and footer
  message-page.tsx        The 404 and "release not found" pages, and the shared footer
  release-shell.tsx       The release page's top bar, with the wordmark alone
  release-view.tsx        The release page layout
  release.css
  stored-release.tsx      Reads a Studio release from its link or this browser
  generated-cover.tsx, platform-icon.tsx, toast.tsx, cover-image.tsx, …
content/
  release.ts              ← the sample release
  studio-sample.ts        ← what Fill Sample fills in
  types.ts                What each field means
lib/
  release.ts              Slugs, video parsing, link checks, encoding, storage
  studio-model.ts         The Studio's drafts and how they become a release
  studio-draft.ts         Keeps the drafts in this browser
  link-identify.ts        Which service a link is from (no network)
  link-lookup.ts          Fetches and reads each service's public details
  studio-autofill.ts      Puts those details into empty draft fields
  cover-art.ts            Draws generated covers
  qr.ts                   Draws QR codes
  image.ts, clipboard.ts
public/artwork/           Sample cover
assets/fonts/             Fonts for the social card (SIL Open Font License)
```

## Deploying to Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), choose **Add New → Project** and import the repository. Vercel detects Next.js; no build settings or environment variables are needed.
3. Click **Deploy**.

To deploy from the command line instead, run `npx vercel` for a preview and `npx vercel --prod` for production.

On Vercel, the site uses the project's production domain for canonical links, the sitemap and social cards. When hosting elsewhere, set `NEXT_PUBLIC_SITE_URL` to the site's address, for example `https://www.example.com`.

## Accessibility

- **Structure.** Semantic landmarks, one `h1` per page, and section headings for the Studio's cards and the release sections.
- **Keyboard.** Every control works from the keyboard and shows a visible focus ring.
- **Choices.** The Studio's formats, release types, framings and video headings are native radio buttons in labelled fieldsets, so the arrow keys move between them. Genres use `aria-pressed`, and the optional details drawer uses `aria-expanded`.
- **Dialogs.** The publish dialog and the phone's preview sheet are native `<dialog>` elements: they keep focus inside, close on Escape and return focus when they close. The Studio asks before replacing or clearing a draft.
- **Form.** Required fields and errors use `required`, `aria-invalid` and `aria-describedby`. The cursor moves to the first problem, and errors are written as what to do ("Enter a song title.").
- **Announcements.** Toasts and the video confirmation are announced through live regions. Generated covers and QR codes have text alternatives.
- **Touch.** On touch screens, chips, buttons and toggles are at least 44 pixels tall.
- **Contrast.** Text meets WCAG AA contrast on every page.
- **Forced colours.** In Windows High Contrast mode, gradient lettering turns to plain text, cards and buttons keep visible edges, and chosen options take the system's selection colours.
- **Motion.** Pages use short fades and lifts. The home page's record turns and floats, the Studio's preview moves when you press play, and the release page's record slides out when the video starts. Under `prefers-reduced-motion` all of it stops: the home record is drawn once and redrawn only when you use it.

## Sample content and credits

- **Releases.** *All the Blue Hills*, *Midnight Echoes*, *Glass Meridian*, their people and their festivals are fictional. Their streaming links point to each platform's home page and are tagged "Demo".
- **Sample cover photographs.** Via [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license).
- **Placeholder videos.**
  - [*Spring*](https://www.youtube.com/watch?v=WhWc3b3KhnY), an open movie by Blender Studio, on the sample release and the film sample.
  - [DEAF KEV – Invincible](https://www.youtube.com/watch?v=J2X5mJ3HDYE), a copyright-free track from NoCopyrightSounds, in the song sample.

  Both are embedded from YouTube.
- **QR codes.** Encoded with [uqr](https://github.com/unjs/uqr) (MIT License).
- **Typefaces.** [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Space Grotesk](https://github.com/floriankarsten/space-grotesk), [Instrument Serif](https://github.com/Instrument/instrument-serif), [Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface), [Unbounded](https://github.com/googlefonts/unbounded) and [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono), all under the SIL Open Font License 1.1.
