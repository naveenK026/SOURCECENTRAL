import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#071421",
        panel: "#10263b",
        mint: "#3fe08f",
        cloud: "#d8e7f8",
        sand: "#d6b98f"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(63, 224, 143, 0.18), 0 24px 70px rgba(5, 20, 33, 0.35)"
      },
      backgroundImage: {
        "mesh-glow":
          "radial-gradient(circle at top left, rgba(63, 224, 143, 0.18), transparent 28%), radial-gradient(circle at top right, rgba(22, 120, 207, 0.18), transparent 26%), linear-gradient(145deg, rgba(7, 20, 33, 1), rgba(10, 29, 47, 0.92))"
      },
      fontFamily: {
        display: ["Avenir Next Condensed", "Trebuchet MS", "sans-serif"],
        body: ["Avenir Next", "Segoe UI", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;
