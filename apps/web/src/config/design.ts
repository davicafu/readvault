// The designs the app can show. "aurora" is the default; the others are
// proposals a person picks from the header (DesignPicker). The choice
// lives in the rv-design cookie of that browser, so the server renders the
// chosen design from the first byte.
// swatch: the ground and two of the design's colours, for its sample in the
// menu (whatever design is showing).
export const designs = [
  { id: "aurora", label: "Aurora", note: "Collections first, under a sweep of light", layout: "current", swatch: ["#151b23", "#5b8def", "#35c3b0"] },
  { id: "poster", label: "Poster", note: "Bold type and blocks of color", layout: "current", swatch: ["#191814", "#ec7ec2", "#f08a24"] },
  { id: "riso", label: "Riso", note: "A risograph print in spot inks", layout: "current", swatch: ["#f5f0e6", "#ff48b0", "#2e4d9b"] },
  { id: "focus", label: "Focus", note: "Unread first, one calm column", layout: "queue", swatch: ["#1f3a2b", "#e0a54a", "#f3f1e9"] },
] as const;

export type Design = (typeof designs)[number]["id"];
export type Layout = (typeof designs)[number]["layout"];

export const DESIGN_COOKIE = "rv-design";

/** The design a cookie value names, or "aurora" for anything else. */
export function designFrom(value: string | undefined): Design {
  return designs.find((d) => d.id === value)?.id ?? "aurora";
}

/** The page structure a design uses; several designs share one. */
export function layoutOf(design: Design): Layout {
  return designs.find((d) => d.id === design)?.layout ?? "current";
}
