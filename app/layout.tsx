import type { Metadata, Viewport } from "next";
import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";
import "@fontsource/instrument-serif";
import "./globals.css";
import { profile } from "@/data/profile";
import { socialLinks } from "@/data/social-links";

const title = `${profile.name} | ${profile.headline}`;
const description = `${profile.name}, frontend developer from Madurai. I build interfaces for Web3 and fintech products with React, Next.js and TypeScript.`;

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: profile.siteUrl }],
  keywords: ["Sarukhan Muthuraman", "Saruk", "Frontend Developer", "React", "Next.js", "TypeScript", "Web3", "Madurai"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: profile.siteUrl, siteName: profile.name, title, description, locale: "en_IN" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#04050a",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  interactiveWidget: "resizes-content",
};

/** Sets a flag before first paint so the intro overlay shows with no flash, and never for reduced-motion users. */
const introFlag = `try{if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!sessionStorage.getItem('saruk-intro-v1'))document.documentElement.dataset.intro='1'}catch(e){}`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  alternateName: profile.preferredName,
  jobTitle: profile.role,
  url: profile.siteUrl,
  address: { "@type": "PostalAddress", addressLocality: "Madurai", addressRegion: "Tamil Nadu", addressCountry: "IN" },
  sameAs: socialLinks.filter((l) => l.kind === "profile").map((l) => l.url),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introFlag }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
