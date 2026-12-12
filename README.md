# Firstlight

**Your work deserves a spotlight.** Firstlight turns a new song or short film into one clean, shareable page: cover art, the video, every place to listen or watch, and the credits.

It has three screens:

- **Home** (`/`) is a full-screen welcome: the headline, a 3D record you can tilt and spin, and **Open Studio**, which starts a release in a short dialog. A link below it opens a sample release.
- **Studio** (`/studio`) is a form for the release's details. **Publish & Get URL** gives you a link to the finished page.
- **Release page** (`/r/<slug>`) is the public page that people see.

There is no database and no sign-in. A published page travels inside its own link (see [How release links work](#how-release-links-work)), so the app deploys as a static site and every link works on any device.

<p>
  <img src="docs/home.jpg" alt="Home: the FIRSTLIGHT wordmark and the headline Your work deserves a spotlight on pale stone, above a vinyl record, a frosted lime glass box and a play button floating on a lime band, with a pale Open Studio button and a link to a sample release on dark green." width="100%">
</p>
<p>
  <img src="docs/studio.jpg" alt="Studio: form cards for cover artwork with an uploaded image preview, a YouTube link marked Valid YouTube ID, and production credits." width="66%">
  <img src="docs/release.jpg" alt="Release page on a phone: mountain-ridge cover photo, Short Film and Sample badges, the title All the Blue Hills and the director Maren Holt." width="31%">
</p>

## Features

**Home**

- The FIRSTLIGHT wordmark: FIRST in Syne, LIGHT in Unbounded with a slow lime sheen, above a thin beam that widens on hover.
- The headline in Plus Jakarta Sans, with "spotlight" in Instrument Serif italic and a lime underline.
- A record sculpture drawn in 3D on a canvas: a vinyl, a frosted glass box and a play button. Drag it to tilt it; click it, or press Enter or Space, to spin it faster. Clicking the wordmark straightens it.
- The sculpture stops animating while you are on another page, and holds still under `prefers-reduced-motion`.
- **Open Studio** opens a quick start: choose Music Release or Film Release and type a working title. **Create Release Draft** opens the Studio with both filled in, and a short message confirms it.
  - Anything you had already typed in the Studio stays, and an empty title keeps the one there.
  - Nothing is saved until you publish. The choices are handed over in memory, not in the address, so reloading the Studio starts it blank.
  - Ctrl- or ⌘-click opens the Studio in a new tab instead, and without JavaScript the button is a plain link to it.
- A link to the sample release.

**Studio**

- Choose a format, Music Release or Short Film. It sets the page's labels, such as "Official Video" or "Official Screening".
- Enter a title, artist or director, release date and description. Title and artist are required; a missing one is flagged on the field and the cursor jumps to it.
- Add cover artwork in one of four ways:
  - upload a file;
  - drag one onto the box;
  - paste an image address;
  - press **Use YouTube Cover** to use the video's thumbnail.

  Uploads are scaled down in the browser before they are stored.
- Paste a YouTube link in any common form (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`, or the bare 11-character ID). A badge confirms when the video ID is recognised.
- Add or remove production credits. Rows without both a role and a name are left out.
- Add links for Spotify, Apple Music, YouTube, Instagram and X or an official website. Bare domains get `https://`; anything that isn't a web address is flagged.
- See a live preview of the page's address as you type the title.
- **Fill Sample** fills in a complete example release.
- **Publish & Get URL** opens a "Your Release Page Is Live" dialog with **Copy Link**, **Open Release Page** and **Edit Details**. The form keeps its values, so you can change something and publish again.

**Release page**

- Cover, format badge, date, title, artist and description.
- A responsive YouTube player, using the privacy-enhanced `youtube-nocookie.com` embed. It loads lazily.
- **Listen & Watch**: one row per link. Each opens in a new tab.
- **Production Credits**.
- **Share**: opens the device's share sheet where there is one, and otherwise copies the link and confirms with a toast.

**Sample content is always labelled.** The built-in sample and anything made with **Fill Sample** show a "Sample" badge, a note under the placeholder video and a "Demo" tag on every link. A link to a platform's home page (for example `https://open.spotify.com`) also gets the "Demo" tag on any release, so a placeholder is never mistaken for the real thing.

**Search and social.** The home page and Studio share a generated Open Graph card: the home page's headline beside its record sculpture, drawn from the same geometry as the canvas. The sample release page uses its cover art as the card and adds schema.org data. The app also generates the favicon and app icons, `robots.txt` and `sitemap.xml`. Pages made in the Studio are marked `noindex`.

## Built with

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components)
- React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Lucide](https://lucide.dev) icons
- YouTube's privacy-enhanced embed
- Plus Jakarta Sans, Space Grotesk, Instrument Serif, Syne and Unbounded, loaded through `next/font`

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

1. It cleans the release data: it trims text, checks the YouTube ID and keeps only `http(s)` links and images.
2. It encodes the data as base64url JSON in the link's fragment: `/r/midnight-echoes#r=eyJzbHVnIjoi…`.
3. It saves a copy in the browser's `localStorage`.

The part after `#` never reaches a server. The release page decodes it in the visitor's browser and cleans it again before showing it, so a hand-made link cannot inject markup or `javascript:` URLs. If a link arrives without its data, the page uses the copy saved in that browser. With neither, it explains what is missing.

Two things follow from this design:

- **Uploaded covers stay on your device.** An uploaded image is too large to carry in a link, so other people see the page without it; the publish dialog says so. To share a cover, paste an image address or use the YouTube thumbnail.
- **Links are long.** They contain the whole page. Use a link shortener if you need a short one.

To store releases on a server instead, replace `releasePath`, `storeRelease` and `readStoredReleases` in [`lib/release.ts`](lib/release.ts) with calls to your own API.

## Customising

### The sample release

The page at `/r/all-the-blue-hills` comes from **[`content/release.ts`](content/release.ts)**. It is rendered on the server with full metadata, and the home page's **Or see a sample release** link points to it. [`content/types.ts`](content/types.ts) documents each field.

| Field | What it controls |
| --- | --- |
| `slug` | The page address, `/r/<slug>`. |
| `type` | `"film"` or `"music"`. Switches labels such as "Short Film" or "Music Release" and "Official Screening" or "Official Video", plus the metadata type. |
| `title`, `artist`, `releaseDate`, `description` | The text on the page. `releaseDate` is free text, for example `"27 November 2026"`. |
| `artworkUrl`, `artworkAlt`, `artworkCredit` | The cover: a file in `public/` (for example `/artwork/ridgelines.jpg`) or an `https` URL, its alt text, and an optional photo credit shown under it. |
| `youtubeId`, `videoTitle`, `videoNote` | The 11-character YouTube ID (from `watch?v=WhWc3b3KhnY`, it is `WhWc3b3KhnY`), the player's accessible name and an optional caption. The video's owner must allow embedding. |
| `credits` | Role and name pairs, in billing order. |
| `links` | `spotify`, `apple`, `youtube`, `instagram`, `website`. Leave one out to hide its row. |
| `sample` | Shows the "Sample" badge and tags every link "Demo". Set it to `false` for a real release. |

Covers in `public/` go through `next/image`. A hosted cover is shown as is; to optimise hosted images too, add their host to `images.remotePatterns` in [`next.config.ts`](next.config.ts).

### Fill Sample

What **Fill Sample** puts in the Studio is in [`content/studio-sample.ts`](content/studio-sample.ts).

### Look and feel

Colours, radii, shadows and animations are design tokens in the `@theme` block of [`app/globals.css`](app/globals.css):

- sage `#d4e4c8`
- stone `#ecece6`
- forest `#132215`
- lime `#b8ff1a`

Shared pieces are small CSS classes in the same file:

- `.sheet`, `.sub-card`
- `.btn-primary`, `.btn-pill`
- `.input-ctrl`, `.link-row`

The typefaces are set in [`app/layout.tsx`](app/layout.tsx).

The home page has its own palette and styles in [`components/home/home.css`](components/home/home.css); its classes start with `home-`. The sculpture's shape and resting pose are in [`components/home/sculpture-geometry.ts`](components/home/sculpture-geometry.ts), which both the canvas and the social card use.

## Project structure

```
app/
  page.tsx                Home
  studio/page.tsx         Studio
  r/[slug]/page.tsx       Release pages: the sample is prerendered, others read their link
  layout.tsx              Fonts, metadata, background lines
  globals.css             Design tokens and shared classes
  opengraph-image.tsx     1200×630 social card, generated at build time
  not-found.tsx           404 page
  icon.svg, favicon.ico, apple-icon.png, robots.ts, sitemap.ts
components/
  home/                   Home stage, canvas sculpture, Studio quick start and their styles
  studio/                 Studio form and publish dialog
  release-view.tsx        The release page layout
  stored-release.tsx      Reads a Studio release from its link or this browser
  share-button.tsx, toast.tsx, cover-image.tsx, …
content/
  release.ts              ← the sample release
  studio-sample.ts        ← what Fill Sample fills in
  types.ts                What each field means
lib/
  release.ts              Slugs, YouTube parsing, link checks, encoding, storage
  quick-start.ts          Hands the home page's quick start to the Studio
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

- **Structure.** Semantic landmarks, one `h1` per page, and section headings for the form cards and release sections.
- **Keyboard.** Every control works from the keyboard and shows a visible focus ring.
- **Dialogs.** The publish dialog and the home page's quick start are native `<dialog>` elements: they keep focus inside, close on Escape and return focus when they close. The quick start's formats are a radio group, so the arrow keys move between them.
- **Form.** Required fields and errors use `required`, `aria-invalid` and `aria-describedby`, and the cursor moves to the first problem.
- **Toggles.** The Studio's format toggle and the home page's record use `aria-pressed`; the record works with Enter and Space, and its canvas is hidden from screen readers. Credit inputs have their own labels.
- **Announcements.** Toasts and the "Valid YouTube ID" badge are announced through live regions.
- **Contrast.** Text meets WCAG AA contrast.
- **Forced colours.** In Windows High Contrast mode the home page's gradient lettering turns to plain text, the quick start's card and buttons keep visible edges, and the chosen format takes the system's selection colours.
- **Motion.** Pages use short fades and lifts; the home page's record turns and floats, and its wordmark has a slow sheen. Under `prefers-reduced-motion` all of it stops: the record is drawn once and redrawn only when you use it.

## Sample content and credits

- **Releases.** *All the Blue Hills*, *Midnight Echoes* and their people are fictional. Their streaming links point to each platform's home page and are tagged "Demo".
- **Sample cover photographs.** Via [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license).
- **Placeholder videos.**
  - [*Spring*](https://www.youtube.com/watch?v=WhWc3b3KhnY), an open movie by Blender Studio, on the sample release.
  - [DEAF KEV – Invincible](https://www.youtube.com/watch?v=J2X5mJ3HDYE), a copyright-free track from NoCopyrightSounds, in Fill Sample.

  Both are embedded from YouTube.
- **Typefaces.** [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans), [Space Grotesk](https://github.com/floriankarsten/space-grotesk), [Instrument Serif](https://github.com/Instrument/instrument-serif), [Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface) and [Unbounded](https://github.com/googlefonts/unbounded), all under the SIL Open Font License 1.1.
