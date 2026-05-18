import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/renderer/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(240 5% 18%)",
        background: "hsl(240 6% 6%)",
        foreground: "hsl(0 0% 96%)",
        muted: "hsl(240 4% 14%)",
        "muted-foreground": "hsl(0 0% 65%)",
        accent: "hsl(240 5% 12%)",
        primary: "hsl(20 95% 60%)",
        "primary-foreground": "hsl(0 0% 6%)",
      },
      fontFamily: {
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
