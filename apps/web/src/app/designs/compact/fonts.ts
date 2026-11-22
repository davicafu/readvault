import { Archivo } from "next/font/google";

// The fonts of the "compact" design proposal, as next/font CSS variable class
// names joined by spaces. Archivo is a grotesque with a width axis: the list
// sets titles a little narrower than the controls, so more of each title fits
// on a row, in one family. Loaded with preload: false, so other designs never
// download it.
const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
  preload: false,
});

export const fontClasses = archivo.variable;
