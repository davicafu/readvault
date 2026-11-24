import { Public_Sans, Source_Serif_4 } from "next/font/google";

// The fonts of the "focus" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Source Serif 4 sets what people read: its optical-size axis cuts the same
// family for a 3rem heading and a 1.2rem paragraph. Public Sans, open and
// plain, sets everything people operate; its zero has no slash, so dates
// read "2026" and not "2Ø26" as they did in Atkinson Hyperlegible Next.
const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-focus-serif",
  display: "swap",
  preload: false,
});

const publicSans = Public_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-focus-sans",
  display: "swap",
  preload: false,
});

export const fontClasses = [sourceSerif.variable, publicSans.variable].join(" ");
