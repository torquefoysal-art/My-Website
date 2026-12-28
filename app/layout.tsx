import type { Metadata, Viewport } from "next";
import { profile } from "@/lib/content";
import "@fontsource-variable/manrope";
import "@fontsource/orbitron/latin-900.css";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

const title = "Foysal Islam — Web Development, Mobile Apps & SEO";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description: profile.description,
  authors: [{ name: profile.name }],
  openGraph: {
    title,
    description: profile.description,
    type: "website",
    images: [{ url: "/images/eclipse.webp", width: 1817, height: 866, alt: "A black superbike under an orange eclipse" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#080809",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return <html lang="en"><body>{children}</body></html>;
}
