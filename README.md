# Firstlight

A cinematic release page for a short film or a music release. Key art, trailer, synopsis, credits and every place to listen or watch sit on one quiet, editorial page, and all of it comes from a single config file.

The repository ships with a sample release, *All the Blue Hills*, a fictional short film. The page labels it as a sample throughout.

<p>
  <img src="docs/desktop.jpg" alt="Desktop view: the title All the Blue Hills in large serif type beside a tall photograph of misty mountain ridges at dawn." width="72%">
  <img src="docs/mobile.jpg" alt="Mobile view: the same title and byline set over the mountain photograph." width="25%">
</p>

## What's on the page

- **Hero.** Full-height key art, release type, title, director or artist, release date and logline, with calls to action for the trailer and the streaming links.
- **Trailer.** A responsive 16:9 YouTube player. Until someone presses play, the page shows a poster built from the key art. YouTube's player only loads on that press, through the privacy-enhanced `youtube-nocookie.com` domain.
- **About.** An editorial synopsis, release information, a pull quote and a short biography.
- **Credits.** Role and name pairs set like end titles, plus a condensed poster-style billing block.
- **Listen & Watch.** Spotify, Apple Music, YouTube, Instagram and the official website, each marked with a "Demo link" tag until a real URL is set.
- **Footer.** Wordmark, closing line, social links and copyright.
- **Share button.** It opens the device's share sheet where one exists (most phones). Otherwise it copies the link and confirms on screen and to screen readers.
- **Search and social previews.** The Open Graph card, favicon and app icons, `robots.txt`, `sitemap.xml` and schema.org data are all generated from the same content.

## Built with

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, statically prerendered)
- React 19 and TypeScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [Lucide](https://lucide.dev) icons
- YouTube's privacy-enhanced embed
- Newsreader and Archivo, loaded through `next/font`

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

## Customising the release

Everything the page says lives in **[`content/release.ts`](content/release.ts)**. Change a value there and every section updates together, along with the page metadata, the share text and the social card. [`content/types.ts`](content/types.ts) documents each field.

| Field | What it controls |
| --- | --- |
| `type` | `"film"` or `"music"`. Switches labels such as "Short Film" or "Music Release", "A film by" or "Music by", and "Official Trailer" or "Official Video", as well as the metadata type. |
| `title`, `titleEmphasis` | The title. Any phrase in `titleEmphasis` is set in italics; if it ends the title, it starts a new line in the hero. |
| `creator` | The director or artist: name, role and a short bio. |
| `releaseDate` | An ISO date (`YYYY-MM-DD`). It is shown as "27 November 2026". |
| `logline` | One or two sentences of plain text. Used in the hero, the meta description and the share text. |
| `synopsis`, `quote`, `facts` | The About section. Facts marked `featured: true` also appear in the hero. |
| `artwork` | The key art: `src`, `alt` text, an optional crop `focus` and an optional photo `credit`. |
| `video` | The YouTube ID, the player's accessible title and an optional caption. |
| `credits` | Role and name pairs, in billing order. |
| `links` | Streaming and social destinations. |
| `studio` | Brand name, legal name for the copyright line, and the closing line. |
| `isSample` | Shows the "Sample release" labels and notices. Set it to `false` for a real launch. |

### Text

In the synopsis, the bio, the quote and the Listen intro, `*asterisks*` set a phrase in italics, for example the title of another film.

### Artwork

Put the image in `public/` (for example `public/artwork/key-art.jpg`) and set `src: "/artwork/key-art.jpg"`. A tall portrait image works best: it fills the hero on desktop and is cropped to fit on smaller screens. `focus` is a CSS `object-position` value, such as `"50% 40%"`, that keeps the important part of the image in frame.

You can also use a hosted image: an `https` URL whose host is listed in `images.remotePatterns` in [`next.config.ts`](next.config.ts). `images.unsplash.com` is already allowed.

The social card is drawn from the same artwork at build time. Use a `.jpg` or `.png` file for it.

### Video

The ID is the 11 characters after `v=` in a YouTube link: for `https://www.youtube.com/watch?v=WhWc3b3KhnY`, it is `WhWc3b3KhnY`. Set `YOUTUBE_ID` at the top of `content/release.ts`, describe the video in `video.title` for screen-reader users, and remove `video.note` once the real trailer is live. The video's owner must allow embedding.

### Links

Each link has a platform name, a short description, an action word ("Listen", "Watch", "Follow") and an `href`. While a link carries `demo: true`, it shows a "Demo link" tag and the section explains where it leads. Replace the URL and delete `demo: true` once the release is live. The sample links point to each platform's home page and to the placeholder video, so none of them pretends to be a real release.

### Look and feel

Colours, easing and animations are design tokens in the `@theme` block of [`app/globals.css`](app/globals.css). There is one accent colour, `--color-accent`, sampled from the dawn in the key art. The typefaces are set in [`app/layout.tsx`](app/layout.tsx).

## Project structure

```
app/
  layout.tsx            Fonts, metadata and viewport
  page.tsx              The release page and its structured data
  globals.css           Design tokens and base styles
  opengraph-image.tsx   1200×630 social card, generated at build time
  not-found.tsx         404 page
  icon.svg, favicon.ico, apple-icon.png
  robots.ts, sitemap.ts
components/             One file per section, plus small shared pieces
content/
  release.ts            ← all of the page's content
  types.ts              What each field means
lib/release.ts          Date formatting, URLs, labels per release type
public/artwork/         Key art
assets/fonts/           Fonts for the social card (SIL Open Font License)
```

## Deploying to Vercel

1. Push the repository to GitHub.
2. In [Vercel](https://vercel.com/new), choose **Add New → Project** and import the repository. Vercel detects Next.js; no build settings or environment variables are needed.
3. Click **Deploy**.

To deploy from the command line instead, run `npx vercel` for a preview and `npx vercel --prod` for production.

On Vercel, the page uses the project's production domain for canonical links and social cards. When hosting elsewhere, set `NEXT_PUBLIC_SITE_URL` to the site's address, for example `https://www.example.com`.

## Accessibility and performance

- **Structure.** Semantic landmarks and a single `h1`, with a skip link and a visible focus ring on every control.
- **Mobile menu.** A native `<dialog>`, which traps focus, closes on Escape and returns focus to the menu button.
- **Contrast.** Text meets WCAG AA contrast, including text laid over the artwork.
- **Motion.** Animation is subtle and switches off under `prefers-reduced-motion`.
- **Images.** The hero image is optimised by `next/image` and preloaded.
- **Video.** The page loads no YouTube scripts until someone presses play.
- **Rendering.** The whole page is static HTML.

## Sample content and credits

- **Release.** *All the Blue Hills*, its people and its streaming links are fictional sample content.
- **Key art.** A sample photograph via [Unsplash](https://unsplash.com), used under the [Unsplash License](https://unsplash.com/license).
- **Placeholder trailer.** [*Spring*](https://www.youtube.com/watch?v=WhWc3b3KhnY), an open movie by Blender Studio, embedded from YouTube.
- **Typefaces.** [Newsreader](https://github.com/productiontype/Newsreader) by Production Type and [Archivo](https://github.com/Omnibus-Type/Archivo) by Omnibus-Type, both under the SIL Open Font License 1.1.
