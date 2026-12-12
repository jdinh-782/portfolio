import type { Metadata, Viewport } from "next";
import { Gabarito } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Johnson Dinh",
  description: "Johnson Dinh's portfolio, pinned to a globe.",
};

export const viewport: Viewport = {
  themeColor: "#d3e7f3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={gabarito.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
