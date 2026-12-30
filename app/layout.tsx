import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/content/home";
import "./globals.css";

const heading = localFont({ src: "./fonts/montserrat-600.woff2", weight: "600", display: "swap", variable: "--heading" });
const body = localFont({
  src: [
    { path: "./fonts/dmsans-400.woff2", weight: "400" },
    { path: "./fonts/dmsans-500.woff2", weight: "500" },
  ],
  display: "swap",
  variable: "--body",
});

export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  icons: { icon: "/img/favicon.png", apple: "/img/apple-touch-icon.png" },
  openGraph: {
    type: "website",
    siteName: "Arquette Digital",
    title: site.title,
    description: site.description,
    images: ["https://arquettedigital.com/img/og.jpg"],
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#121212" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
