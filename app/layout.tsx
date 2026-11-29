import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Anek_Devanagari } from "next/font/google";
import "@ui-sdk/core/web.css";
import "slot-text/style.css";
import "@/styles/global.css";

const devanagari = Anek_Devanagari({
  subsets: ["devanagari", "latin"],
  display: "swap",
  variable: "--font-anek-devanagari",
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Lipi",
  description: "A composer that shows how each word of a Hinglish message was read.",
  openGraph: {
    title: "Lipi",
    description: "A composer that shows how each word of a Hinglish message was read.",
    images: ["/og.svg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={devanagari.variable}>
      <body>{children}</body>
    </html>
  );
}
