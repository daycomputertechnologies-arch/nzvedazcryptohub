import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/**/*.{ts,tsx,js,jsx}",
    "./app/**/*.{ts,tsx,js,jsx}",
    "./pages/**/*.{ts,tsx,js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "rgba(148, 163, 184, 0.16)",
        input: "rgba(148, 163, 184, 0.06)",
        ring: "rgba(148, 163, 184, 0.25)",
        chart: {
          1: "hsl(210 80% 95%)",
          2: "hsl(210 75% 88%)",
          3: "hsl(210 70% 80%)",
        },
      },
      fontFamily: {
        poppins: ["var(--font-poppins)", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;