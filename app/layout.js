import "./globals.css";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { BRAND, brandTitle, siteUrl } from "./lib/brand";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const jetMono = JetBrains_Mono({
  variable: "--font-jet-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  metadataBase: new URL(siteUrl()),
  title: brandTitle("PDF tools that never see your files"),
  description:
    "Merge, compress, split and convert PDFs entirely in your browser. Your documents never leave your device — not even for a millisecond. Join the waitlist.",
  keywords: [
    "doczip",
    BRAND.domain,
    "private PDF",
    "browser PDF",
    "local PDF tools",
    "no upload PDF",
    "offline PDF toolkit",
  ],
  openGraph: {
    type: "website",
    title: brandTitle("PDF tools that never see your files"),
    description:
      "Merge, compress, split and convert PDFs entirely in your browser. Zero uploads. Zero servers. Zero risk.",
    url: "/",
    siteName: BRAND.name,
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: brandTitle("PDF tools that never see your files"),
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: brandTitle("PDF tools that never see your files"),
    description:
      "Merge, compress, split and convert PDFs entirely in your browser. Zero uploads. Zero servers.",
    images: ["/twitter-image"],
  },
  robots: { index: true, follow: true },
};

export const viewport = {
  themeColor: "#0a0a0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }) {
  /* suppressHydrationWarning: Cursor / extensions may inject attrs on <html> in dev. */
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${jetMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full bg-[var(--background)] text-[var(--foreground)]"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
