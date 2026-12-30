import type { Metadata } from "next";
import localFont from 'next/font/local';
import Nav from "@/components/layout/Nav";
import Footer from "@/components/layout/Footer";
import MotionProvider from "@/components/layout/MotionProvider";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const spaceGrotesk = localFont({
  src: './fonts/space-grotesk-latin-wght-normal.woff2',
  variable: '--font-heading',
  display: 'swap',
});

const dmSans = localFont({
  src: './fonts/dm-sans-latin-wght-normal.woff2',
  variable: '--font-body',
  display: 'swap',
});

const description = "Personal website — Experience maxer, adventurer, builder.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Swapnil Napuri",
  description,
  openGraph: {
    title: "Swapnil Napuri",
    description,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Swapnil Napuri",
    description,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${dmSans.variable}`}>
      <body className="min-h-screen flex flex-col bg-surface text-foreground antialiased">
        <MotionProvider>
          <Nav />
          <main className="pt-16 flex-1 overflow-x-clip">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
