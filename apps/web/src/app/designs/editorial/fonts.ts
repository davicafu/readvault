import { Archivo, Newsreader } from "next/font/google";

// The fonts of the "editorial" design proposal, as next/font CSS variable class
// names joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Newsreader was drawn for reading on screens and has an optical-size axis:
// the same family sets a 6rem headline and a 1.2rem paragraph, each cut for
// its size, the way a magazine sets its display and text from one family.
// Archivo, with its width axis, sets everything people operate, narrowed for
// the menu and the facts so they stay small beside the type.
const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-ed-serif",
  display: "swap",
  preload: false,
});

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-ed-sans",
  display: "swap",
  preload: false,
});

export const fontClasses = [newsreader.variable, archivo.variable].join(" ");
