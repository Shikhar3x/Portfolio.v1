import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { GeistSans } from "geist/font/sans";
import { portfolio } from "@/config/portfolio";
import { creator, description, isPreview, siteUrl, title } from "@/lib/site";
import "./globals.css";

export const viewport: Viewport = { themeColor: "#4CBB17" };

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title,
  description,
  authors: [{ name: portfolio.name }],
  alternates: { canonical: "/" },
  robots: isPreview ? { index: false, follow: false } : undefined,
  openGraph: {
    title,
    description,
    siteName: portfolio.name,
    url: "/",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    creator: creator ? `@${creator}` : undefined,
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  preload("/fonts/OnTop-Regular.woff2", {
    as: "font",
    type: "font/woff2",
    crossOrigin: "anonymous",
  });
  return (
    <html lang="en" className={GeistSans.variable}>
      <body>{children}</body>
    </html>
  );
}
