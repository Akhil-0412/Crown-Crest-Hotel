import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import LenisProvider from "@/components/LenisProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Absolute base for OG/Twitter URLs: explicit var, else Vercel production domain, else localhost (dev only)
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
const description =
  "Crown & Crest Wellness Resorts: five-star winter wellness stays in London, Manchester and Edinburgh. Book with Olivia, our AI voice concierge.";

export const viewport: Viewport = { themeColor: "#0d0a08", colorScheme: "dark" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Crown & Crest Wellness Resorts | London, Manchester, Edinburgh",
    template: "%s | Crown & Crest",
  },
  description,
  openGraph: {
    type: "website",
    siteName: "Crown & Crest Wellness Resorts",
    title: "Crown & Crest Wellness Resorts",
    description,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image", title: "Crown & Crest Wellness Resorts", description },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning // the script below may add data-seen before React starts
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} dark h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Skip the opening doors for returning guests, deep links and other pages. Runs before first paint. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(location.pathname!="/"||location.hash||sessionStorage.getItem("cc-seen"))document.documentElement.dataset.seen=""}catch(e){}` }} />
        <a href="#main" className="skip-link">Skip to content</a>
        <LenisProvider>
          {children}
        </LenisProvider>
      </body>
    </html>
  );
}
