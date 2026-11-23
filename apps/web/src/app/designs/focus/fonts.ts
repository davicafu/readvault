import { Atkinson_Hyperlegible_Next, Source_Serif_4 } from "next/font/google";

// The fonts of the "focus" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Source Serif 4 sets what people read: its optical-size axis cuts the same
// family for a 2.6rem title and a 1.2rem paragraph. Atkinson Hyperlegible
// Next, drawn for legibility first, sets everything people operate.
const sourceSerif = Source_Serif_4({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-focus-serif",
  display: "swap",
  preload: false,
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin", "latin-ext"],
  variable: "--font-focus-sans",
  display: "swap",
  preload: false,
});

export const fontClasses = [sourceSerif.variable, atkinson.variable].join(" ");
