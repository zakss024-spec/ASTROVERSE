import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./visual-refresh.css";

export const metadata: Metadata = {
  title: "ASTROVERSE — Menjelajahi Pengetahuan Luar Angkasa",
  description: "Platform edukasi astronomi berbahasa Indonesia: simulasi Tata Surya 3D, sejarah eksplorasi antariksa, dan arsip dokumen resmi.",
  applicationName: "ASTROVERSE",
  keywords: ["astronomi", "Tata Surya", "NASA", "sejarah antariksa", "planet", "edukasi"],
  authors: [{ name: "Zakss" }],
  openGraph: {
    title: "ASTROVERSE",
    description: "Menjelajahi Pengetahuan Luar Angkasa",
    type: "website",
    locale: "id_ID"
  }
};

export const viewport: Viewport = {
  themeColor: "#070b10",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode> }) {
  return <html lang="id"><body>{children}</body></html>;
}
