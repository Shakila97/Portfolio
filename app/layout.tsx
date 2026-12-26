import type { Metadata } from "next";
import { Doto, Instrument_Sans, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const doto = Doto({
  variable: "--font-doto",
  subsets: ["latin"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shakila Sandun | Creative Technologist",
  description: "Shakila Sandun is a creative technologist working across code and design.",
  keywords: ["creative technologist", "portfolio", "web developer", "designer", "Next.js", "React", "Tailwind CSS"],
  authors: [{ name: "Shakila Sandun" }],
  openGraph: {
    title: "Shakila Sandun | Creative Technologist",
    description: "Creative technologist working across code and design.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${doto.variable} ${instrument.variable} scroll-smooth`}>
      <body
        className={`${inter.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
