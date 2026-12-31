import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NZVEDAZ Crypto Hub & Academy",
    short_name: "NZVEDAZ Crypto Hub & Academy",
    description:
      "African-rooted cryptocurrency intelligence, blockchain education and ecosystem platform.",
    start_url: "/",
    display: "standalone",
    background_color: "#050914",
    theme_color: "#f5b400",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/maskable-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
