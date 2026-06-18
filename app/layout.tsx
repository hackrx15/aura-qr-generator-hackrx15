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
  title: "AuraQR — Premium QR Code Generator",
  description: "Generate beautiful, custom QR codes with custom colors, frames, and structured details (WiFi, vCard, URLs) in high quality.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable}`}
    >
      <body>
        <div className="ambient-glow">
          <div className="blob-1"></div>
          <div className="blob-2"></div>
        </div>
        {children}
      </body>
    </html>
  );
}
