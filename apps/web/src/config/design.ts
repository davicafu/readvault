// The designs the app can show. "aurora" is the default; the others are
// proposals a person picks from the header (DesignPicker). The choice
// lives in the rv-design cookie of that browser, so the server renders the
// chosen design from the first byte.
export const designs = [
  { id: "aurora", label: "Aurora", note: "Collections first, under a sweep of light", layout: "current" },
  { id: "poster", label: "Poster", note: "Bold type and blocks of color", layout: "current" },
  { id: "riso", label: "Riso", note: "A risograph print in spot inks", layout: "current" },
  { id: "focus", label: "Focus", note: "Unread first, one calm column", layout: "queue" },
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
