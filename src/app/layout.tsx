import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import type { ReactNode } from "react";
import { StartupLoader } from "@/components/ui/StartupLoader";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["200", "400", "500", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://nzvedazcryptohub.io"),
  title: {
    default: "NZVEDAZ Crypto Hub & Academy",
    template: "%s | NZVEDAZ Crypto Hub & Academy",
  },
  description:
    "African-rooted cryptocurrency intelligence, blockchain education and ecosystem platform.",
  keywords:
    "cryptocurrency, blockchain, education, Africa, crypto hub, NZVEDAZ, learn crypto",
  authors: [
    {
      name: "NZVEDAZ",
      url: "https://nzvedazcryptohub.io",
    },
  ],
  creator: "NZVEDAZ",
  publisher: "NZVEDAZ",
  applicationName: "NZVEDAZ Crypto Hub & Academy",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "NZVEDAZ Crypto Hub & Academy",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
    shortcut: "/icons/favicon-32.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#f5b400",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-screen font-sans">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <StartupLoader />
        {children}
      </body>
    </html>
  );
}
