import type { Metadata } from "next";
import { IBM_Plex_Sans, JetBrains_Mono, Newsreader } from "next/font/google";
import { profile } from "./data/profile";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000");
const siteDescription =
  "Professional portfolio for Miroslavna Kovylina, Data Scientist, AI specialist, NLP practitioner and PhD experimental physicist.";

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: `${profile.name} | Data Scientist & AI Specialist`,
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/icon.svg",
  },
  openGraph: {
    title: `${profile.name} | Data Scientist & AI Specialist`,
    description: siteDescription,
    url: "/",
    siteName: `${profile.name} Portfolio`,
    images: [
      {
        url: profile.portrait.src,
        width: 900,
        height: 900,
        alt: profile.portrait.alt,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${profile.name} | Data Scientist & AI Specialist`,
    description: siteDescription,
    images: [profile.portrait.src],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteUrl.toString(),
    image: new URL(profile.portrait.src, siteUrl).toString(),
    email: `mailto:${profile.email}`,
    sameAs: [profile.linkedIn],
    jobTitle: "Data Scientist and Applied AI Specialist",
    address: {
      "@type": "PostalAddress",
      addressLocality: profile.location,
      addressCountry: "Spain",
    },
    knowsAbout: profile.capabilities,
    alumniOf: profile.education,
  };

  return (
    <html lang="en">
      <body className={`${plexSans.variable} ${newsreader.variable} ${jetbrainsMono.variable}`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
