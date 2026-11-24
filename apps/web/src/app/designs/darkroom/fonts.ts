import { Barlow_Condensed, Newsreader, Permanent_Marker } from "next/font/google";

// The fonts of the "darkroom" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Permanent Marker is the grease pencil that names each contact sheet.
// Barlow Condensed is the film's edge printing: the counts along the rebate.
// Newsreader sets what people read, from the titles on the frames to the
// print hanging to dry.
const marker = Permanent_Marker({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-darkroom-pencil",
  display: "swap",
  preload: false,
});

const edge = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-darkroom-edge",
  display: "swap",
  preload: false,
});

const newsreader = Newsreader({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  variable: "--font-darkroom-read",
  display: "swap",
  preload: false,
});

export const fontClasses = [marker.variable, edge.variable, newsreader.variable].join(" ");
