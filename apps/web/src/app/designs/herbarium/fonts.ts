import { Caveat, Cutive_Mono, Libre_Caslon_Display, Libre_Caslon_Text } from "next/font/google";

// The fonts of the "herbarium" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Caslon set the natural history monographs of the eighteenth and nineteenth
// centuries: Libre Caslon Text sets what people read, Libre Caslon Display
// the headings. Cutive Mono types the determination labels, as a herbarium's
// typewriter did. Caveat is the curator's hand on the accession slips.
const caslonText = Libre_Caslon_Text({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-herb-book",
  display: "swap",
  preload: false,
});

const caslonDisplay = Libre_Caslon_Display({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-herb-title",
  display: "swap",
  preload: false,
});

const cutive = Cutive_Mono({
  subsets: ["latin", "latin-ext"],
  weight: "400",
  variable: "--font-herb-type",
  display: "swap",
  preload: false,
});

const caveat = Caveat({
  subsets: ["latin", "latin-ext"],
  variable: "--font-herb-hand",
  display: "swap",
  preload: false,
});

export const fontClasses = [caslonText.variable, caslonDisplay.variable, cutive.variable, caveat.variable].join(" ");
