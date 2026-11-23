// The designs the app can show. "current" is the default; the others are
// proposals a person picks from the header (DesignPicker). The choice
// lives in the rv-design cookie of that browser, so the server renders the
// chosen design from the first byte.
export const designs = [
  { id: "current", label: "Current", note: "Collections first, with glow", layout: "current" },
  { id: "motion", label: "Current, new motion", note: "The same, with reworked animations", layout: "current" },
  { id: "queue-own", label: "Reading queue", note: "Unread first, current colors, flat", layout: "queue" },
  { id: "queue-glow", label: "Reading queue with glow", note: "Unread first, current colors and glow", layout: "queue" },
  { id: "queue", label: "Reading queue on paper", note: "Unread first, warm paper and ink", layout: "queue" },
  { id: "focus", label: "Focus", note: "Unread first, one calm column", layout: "queue" },
  { id: "editorial", label: "Editorial", note: "A magazine contents page", layout: "editorial" },
] as const;

export type Design = (typeof designs)[number]["id"];
export type Layout = (typeof designs)[number]["layout"];

export const DESIGN_COOKIE = "rv-design";

/** The design a cookie value names, or "current" for anything else. */
export function designFrom(value: string | undefined): Design {
  return designs.find((d) => d.id === value)?.id ?? "current";
}

/** The page structure a design uses; several designs share one. */
export function layoutOf(design: Design): Layout {
  return designs.find((d) => d.id === design)?.layout ?? "current";
}
