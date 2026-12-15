import type { Metadata } from "next";
import { Bebas_Neue, Fraunces, Inter } from "next/font/google";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-inter",
});

const display = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-bebas",
});

const legal = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:2700";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CRAZY FANS — Film Hoods, Star Lineups & Fan Favourites",
    template: "%s · Crazy Fans",
  },
  description: "Track opening-day hype, lock your Opening Clash winner, vote in live hood polls, and build your star lineup.",
  openGraph: {
    title: "CRAZY FANS — Film Hoods, Star Lineups & Fan Favourites",
    description: "Film hoods, star lineups, live polls, and a personal watchlist.",
    siteName: "Crazy Fans",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "CRAZY FANS — Film Hoods, Star Lineups & Fan Favourites",
    description: "Film hoods, star lineups, live polls, and a personal watchlist.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable} ${legal.variable} dark h-full antialiased`}>
      <body className={`${sans.className} min-h-screen bg-obsidian text-gray-100 antialiased selection:bg-goldAccent selection:text-obsidian`}>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
        {children}
      </body>
    </html>
  );
}
