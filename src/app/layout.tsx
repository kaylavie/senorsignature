// src/app/layout.tsx

import type { Metadata } from "next";
import { Geist, Lora } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

const SITE_NAME = "Señor Signature";
const SITE_URL = "https://senorsignature.com";

const DESCRIPTION =
  "Create, smooth and refine your handwritten signature online. Download transparent PNG, SVG and JPG signature images. Free, private and no registration required.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Free Online Signature Maker | Señor Signature",
    template: "%s | Señor Signature",
  },

  description: DESCRIPTION,

  applicationName: SITE_NAME,

  authors: [
    {
      name: SITE_NAME,
      url: SITE_URL,
    },
  ],

  creator: SITE_NAME,
  publisher: SITE_NAME,

  category: "Utilities",

  robots: {
    index: true,
    follow: true,

    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: "Free Online Signature Maker | Señor Signature",
    description: DESCRIPTION,
  },

  twitter: {
    card: "summary",
    title: "Free Online Signature Maker | Señor Signature",
    description: DESCRIPTION,
  },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geist.variable} ${lora.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
