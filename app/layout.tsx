import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Preloader from "@/components/Preloader";
import "./globals.css";

const sans = Inter_Tight({ subsets: ["latin"], variable: "--font-sans", display: "swap", weight: ["400","500","600","700"] });
const mono = IBM_Plex_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", weight: ["400","500"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://neurafiscal.com"),
  title: "Outsourced finance, research and automation | Neura Fiscal",
  description:
    "Accounting, financial planning and market research for growing businesses. Bring us one decision or give us a part of your finance department to run.",
  applicationName: "Neura Fiscal",
  icons: {
    icon: [{ url: "/brand/Favicon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/brand/Icon-180.png" }],
  },
  openGraph: { siteName: "Neura Fiscal", type: "website", locale: "en_GB" },
  robots: { index: true, follow: true },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body data-design="nf-v2">
        <a className="skip-link" href="#main">Skip to content</a>
        <Preloader />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
