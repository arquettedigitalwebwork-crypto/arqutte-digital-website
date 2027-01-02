import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://arquettedigital.com/"),
  title: "Business Consulting & Digital Marketing Agency in Bangalore",
  description:
    "Start, build or grow your business with one team. Business consulting firm and digital marketing agency in Bangalore, from registration to marketing.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Arquette Digital",
    url: "/",
    title: "Business Consulting & Digital Marketing Agency in Bangalore",
    description:
      "Start, build or grow your business with one team. Business consulting firm and digital marketing agency in Bangalore, from registration to marketing.",
    images: ["/img/og.jpg"],
  },
  twitter: { card: "summary_large_image" },
  // Google Search Console ownership. Keep this: removing it ends the verification.
  verification: { google: "XjZGk40mH8WC9gLszk5aD7KAOhkcv4a6ko9SPRCJh1Y" },
  icons: { icon: "/img/favicon.png", apple: "/img/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#ffffff" };

// Google containers. GTM-MG6FZJ5M sends visits to GA4 (G-Z379WKTGBQ). GTM-KDN9WFLD is the Tag Manager container for other tags:
// never add the same GA4 ID there, or every visit is counted twice. Both share the one start-up code below.
// Not loaded in `npm run dev`, so our own previews are not counted.
const CONTAINERS = ["GTM-MG6FZJ5M", "GTM-KDN9WFLD"];
const GOOGLE_TAG = `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
`;
const counted = process.env.NODE_ENV === "production";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Fetch the fonts first: on slow phones the text then shows about two seconds sooner and never jumps.
  for (const font of ["dmsans-400", "dmsans-500", "montserrat-600"]) preload(`/fonts/${font}.woff2`, { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <head>
        {counted && CONTAINERS.map((id) => <script key={id} async src={`https://www.googletagmanager.com/gtm.js?id=${id}`} />)}
        {counted && <script dangerouslySetInnerHTML={{ __html: GOOGLE_TAG }} />}
      </head>
      <body>{children}</body>
    </html>
  );
}
