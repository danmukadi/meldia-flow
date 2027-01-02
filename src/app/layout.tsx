import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "boxicons/css/boxicons.min.css"; // icon font for the `bx bx-*` classes
import "./globals.css";
import { SITE } from "@/lib/site";

// Fonts are bundled from src/fonts (no Google Fonts request). All are variable
// fonts, so one file covers every weight. The CSS variable names are prefixed
// with --next- so they don't clash with the Tailwind theme names in globals.css.
const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  variable: "--next-geist-sans",
  weight: "100 900",
  display: "swap",
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  variable: "--next-geist-mono",
  weight: "100 900",
  display: "swap",
});

const jetbrainsMono = localFont({
  src: "../fonts/JetBrainsMono-Variable.woff2",
  variable: "--next-jetbrains-mono",
  weight: "100 800",
  display: "swap",
});

// Used for numbers across the project (the `font-sans-flex` class).
const googleSansFlex = localFont({
  src: "../fonts/GoogleSansFlex-Variable.woff2",
  variable: "--next-google-sans-flex",
  weight: "1 1000",
  display: "swap",
});

const outfit = localFont({
  src: "../fonts/Outfit-Variable.woff2",
  variable: "--next-outfit",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Meldia Flow",
    template: "%s · Meldia Flow",
  },
  description: "Map your income, bills and savings on one board. See where each paycheck goes, find what doesn’t add up, and try a fix first. Free to start.",
  // how a shared link looks; the picture is opengraph-image.png, next to this file
  openGraph: { siteName: "Meldia Flow", type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// Shared by both sides of the project: the marketing website in (website)
// and the product in (app). Each side adds its own layout on top of this.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // tells Next to leave smooth scrolling off when moving between pages (see globals.css)
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${jetbrainsMono.variable} ${googleSansFlex.variable} ${outfit.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
