import { portfolio } from "@/config/portfolio";
import { socialLinks } from "./links";

// Resolve the public origin once at build time. Preview URLs must never
// replace the production domain in search results or shared links.
function publicOrigin() {
  const production = process.env.VERCEL_ENV === "production";
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const origin =
    process.env.SITE_URL?.trim() ||
    (productionHost
      ? `https://${productionHost}`
      : `http://localhost:${process.env.PORT || 3000}`);
  const url = new URL(origin);
  if (production && url.protocol !== "https:") {
    throw new Error("Set SITE_URL to the public HTTPS origin for production.");
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "SITE_URL must be an HTTP(S) origin without a path, credentials, query or hash.",
    );
  }
  return url;
}

export const siteUrl = publicOrigin();
export const isPreview = process.env.VERCEL_ENV === "preview";
export const title = `${portfolio.name} — ${portfolio.title}`;
export const description = portfolio.description;
export const creator = portfolio.socials.X?.match(
  /^https:\/\/(?:www\.)?x\.com\/([a-z0-9_]{1,15})\/?$/i,
)?.[1];

export function profileSchema() {
  const { name, title: jobTitle, skills, socials } = portfolio;
  // The temporary platform homepages are not personal profiles.
  const profiles = socialLinks(socials)
    .map(({ href }) => href)
    .filter((href) => new URL(href).pathname !== "/");

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: title,
    description,
    url: siteUrl.href,
    mainEntity: {
      "@type": "Person",
      "@id": new URL("#person", siteUrl).href,
      name,
      jobTitle,
      url: siteUrl.href,
      knowsAbout: skills.length ? skills : undefined,
      sameAs: profiles.length ? profiles : undefined,
    },
  };
}
