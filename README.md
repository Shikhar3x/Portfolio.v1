# Shikharx portfolio

A single page built with Next.js, TypeScript and Tailwind CSS. The page renders as HTML and adds the sticky panels, GSAP reveals and Lenis scrolling in the browser.

## Run locally

Use Node.js 24 and npm, then run `npm ci` and `npm run dev`. Open [localhost:3000](http://localhost:3000/). The local preview uses the system motion preference. The optional `?preview=stack` query explicitly enables the animated deck for a demonstration.

## Edit the portfolio

Update [config/portfolio.ts](config/portfolio.ts). The title and description control search and social previews. The hero has separate copy. Leave the email blank to hide it.

Instagram, X and GitHub use personal profiles. Discord, Mastodon and Bluesky currently point to platform homepages. Replace those URLs when ready or remove the corresponding entries. Only profile links appear in the page's structured data.

The three projects use interactive SVG studies. To use a screenshot, put the image in `public/images/` and replace the project's `study` field with `image`. Use a landscape crop near 400 × 224 and keep the subject near the center.

```ts
image: { src: "/images/project.webp", alt: "Describe the visible project interface" },
```

Add the project's public HTTPS address in its `url` field to link the title. Omit it when no destination is available.

## Check a release

Run `npm run lint`, `npm run typecheck`, `npm run build` and `npm start`. With the server running, run `npm test` in a second terminal. Tests use installed Google Chrome through Playwright Core. Set `BASE_URL` if the running server uses another address.

## Deploy on Vercel

1. Push the source to your Git provider. Import that repository into Vercel, using the folder containing `package.json` as the root.
2. Choose the Next.js preset and leave build and output settings at their defaults. Use Node.js 24 to match the tested build.
3. For a custom domain, set `SITE_URL` to the full HTTPS origin without a path and rebuild. Otherwise, the site uses `VERCEL_PROJECT_PRODUCTION_URL`. Keep Vercel system environment variables enabled.
4. Deploy and verify the canonical URL, `/robots.txt`, `/sitemap.xml` and `/opengraph-image` on the public domain. Preview builds use a noindex directive. Use the root URL for sharing.

The site has no database, API keys or external font requests. On Top is self-hosted under the [SIL Open Font License](public/fonts/OFL.txt).
