// The design a build shows. The current design is the default; the others are
// proposals built side by side with `make designs` (see the README). It is
// read at build time, so each proposal has its own build.
export type Design = "current" | "queue" | "editorial" | "compact";

const proposals: readonly Design[] = ["queue", "editorial", "compact"];

const requested = process.env.NEXT_PUBLIC_RV_DESIGN ?? "";

export const design: Design = (proposals as readonly string[]).includes(requested) ? (requested as Design) : "current";
