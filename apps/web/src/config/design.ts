// The designs the app can show. "current" is the default; the others are
// proposals a person picks at the foot of any page (DesignPicker). The choice
// lives in the rv-design cookie of that browser, so the server renders the
// chosen design from the first byte.
export const designs = [
  { id: "current", label: "Current", layout: "current" },
  { id: "queue-own", label: "Reading queue, current colors", layout: "queue" },
  { id: "queue-glow", label: "Reading queue, current colors and glow", layout: "queue" },
  { id: "queue", label: "Reading queue, paper", layout: "queue" },
  { id: "editorial", label: "Editorial", layout: "editorial" },
  { id: "compact", label: "Compact", layout: "compact" },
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
