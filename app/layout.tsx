import type { Metadata, Viewport } from "next";
import { profile } from "@/lib/content";
import "@fontsource-variable/geist";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "./tailwind.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = "Foysal Studio — Web Development, Mobile Apps & SEO by Foysal Islam";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: profile.description,
  authors: [{ name: profile.name }],
  openGraph: {
    title,
    description: profile.description,
    type: "website",
    images: [{ url: "/images/studio.jpg", width: 1200, height: 630, alt: "Foysal Studio — Websites, apps and brands." }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#030509",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
