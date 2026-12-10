import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'ASTROVERSE — Explore the Universe', description: 'Jelajahi alam semesta melalui pembelajaran astronomi interaktif.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="id"><body>{children}</body></html>; }
