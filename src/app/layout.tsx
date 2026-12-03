
import type { Metadata } from "next";
import { Geist, Lora } from "next/font/google";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Free Online Signature Maker | Señor Signature",
    template: "%s | Señor Signature",
  },
  description:
    "Create, refine and download your handwritten signature. " +
    "Free online signature maker with natural ink strokes, " +
    "transparent PNG and SVG exports. No account required.",
  applicationName: "Señor Signature",
  metadataBase: new URL("https://senorsignature.com"),
  openGraph: {
    title: "Señor Signature — Free Online Signature Maker",
    description:
      "Draw, refine and export your signature directly in your browser.",
    url: "https://senorsignature.com",
    siteName: "Señor Signature",
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geist.variable} ${lora.variable}`}>
        {children}
      </body>
    </html>
  );
}

