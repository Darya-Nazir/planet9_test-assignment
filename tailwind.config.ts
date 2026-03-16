import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f172a",
        mist: "#e2e8f0",
        tide: "#0f766e",
        foam: "#f8fafc",
      },
    },
  },
  plugins: [],
} satisfies Config;

