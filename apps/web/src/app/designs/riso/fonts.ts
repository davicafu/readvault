import { Bricolage_Grotesque } from "next/font/google";

// The fonts of the "riso" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Bricolage Grotesque is a chunky grotesque with ink traps and a width axis:
// heavy and narrow at its display size it is the type of a printed zine
// cover, and at text size it still sets every control. The article text
// keeps the app's Literata, which reads better at length.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin", "latin-ext"],
  axes: ["opsz", "wdth"],
  variable: "--font-riso",
  display: "swap",
  preload: false,
});

export const fontClasses = bricolage.variable;
