import { Archivo } from "next/font/google";

// The fonts of the "poster" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Archivo is a grotesque in the line of the Swiss and international
// typographic posters, with a width axis from compressed to expanded: one
// family sets the huge cropped collection names (heavy and narrow) and every
// control (regular width), as a poster's single type family would. The
// article text keeps the app's Literata, which reads better at length.
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-poster",
  display: "swap",
  preload: false,
});

export const fontClasses = archivo.variable;
