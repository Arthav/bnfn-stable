import localFont from "next/font/local";

export const urbanist = localFont({
  src: "./urbanist/latin.woff2",
  variable: "--font-urbanist",
  weight: "100 900",
  style: "normal",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Urbanist Extended", "Arial"],
});
