import type { Metadata } from "next";
import { Poppins } from "next/font/google";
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
  description: "African-rooted cryptocurrency intelligence, blockchain education and ecosystem platform.",
  icons: { icon: "/brand/africa-globe.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={poppins.variable}>
      <body className="min-h-screen font-sans">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
