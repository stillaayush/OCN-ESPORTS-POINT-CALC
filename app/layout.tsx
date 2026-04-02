import type { Metadata } from "next";
import { Orbitron } from "next/font/google";
import Providers from "./providers";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ['latin'],
  variable: '--font-orbitron',
  weight: ['400', '500', '600', '700', '800', '900'],
});

export const metadata: Metadata = {
  title: "OCN ESP CALC",
  description:
    "OCN ESP CALC is a professional esports standings engine for BGMI, Valorant, Free Fire, and CODM.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full antialiased ${orbitron.variable}`}>
      <body className="min-h-full flex flex-col bg-black text-white">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
