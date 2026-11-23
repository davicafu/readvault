"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";

import { DESIGN_COOKIE, designs, layoutOf, type Design } from "@/config/design";

import { useDesign } from "./DesignContext";

// A year, so the choice outlives the browser session.
const MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Switches the app's design in place. The look changes at once; the server
 * then renders the parts whose structure differs (the home of the queue
 * designs, the compact list).
 */
export function DesignPicker() {
  const [picked, setPicked] = useState(useDesign());
  const router = useRouter();
  const [switching, startSwitching] = useTransition();

  const onChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const next = e.target.value as Design;
    setPicked(next);
    document.cookie = `${DESIGN_COOKIE}=${next}; path=/; max-age=${MAX_AGE}; samesite=lax`;
    const root = document.documentElement;
    if (next === "current") {
      delete root.dataset.design;
    } else {
      root.dataset.design = next;
    }
    const layout = layoutOf(next);
    if (layout === "current") {
      delete root.dataset.layout;
    } else {
      root.dataset.layout = layout;
    }
    startSwitching(() => router.refresh());
  };

  return (
    <footer className="design-picker">
      <label htmlFor="design-picker">Design</label>
      <select id="design-picker" value={picked} onChange={onChange} aria-busy={switching}>
        {designs.map((d) => (
          <option key={d.id} value={d.id}>
            {d.label}
          </option>
        ))}
      </select>
    </footer>
  );
}
