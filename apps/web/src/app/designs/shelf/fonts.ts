import { Big_Shoulders, Courier_Prime, EB_Garamond } from "next/font/google";

// The fonts of the "shelf" design, as next/font CSS variable class names
// joined by spaces. Loaded with preload: false, so other designs never
// download them.
//
// Big Shoulders, a condensed civic sans first drawn for Chicago's public
// signage, letters the spines and the headings like a municipal library's
// stamped cloth. EB Garamond sets what people read, as a printed book would.
// Courier Prime types the call-number labels and the catalogue cards' facts,
// as a library typewriter did.
const shoulders = Big_Shoulders({
  subsets: ["latin"],
  variable: "--font-shelf-spine",
  display: "swap",
  preload: false,
});

const garamond = EB_Garamond({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-shelf-book",
  display: "swap",
  preload: false,
});

const courier = Courier_Prime({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-shelf-type",
  display: "swap",
  preload: false,
});

export const fontClasses = [shoulders.variable, garamond.variable, courier.variable].join(" ");
