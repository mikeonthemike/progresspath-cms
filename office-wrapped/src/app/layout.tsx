import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Office Wrapped 2025 | Your Year in Review",
  description: "Discover your office personality, achievements, and fun stats from 2025. Generate shareable cards for social media!",
  keywords: ["office wrapped", "2025", "work stats", "year in review", "office personality"],
  authors: [{ name: "Office Wrapped" }],
  openGraph: {
    title: "Office Wrapped 2025",
    description: "Discover your office personality and share your 2025 work stats!",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Office Wrapped 2025",
    description: "Discover your office personality and share your 2025 work stats!",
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
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
      >
        {children}
      </body>
    </html>
  );
}
