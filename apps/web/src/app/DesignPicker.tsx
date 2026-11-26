"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

import { DESIGN_COOKIE, designs, layoutOf, type Design } from "@/config/design";

import { ActionIcon } from "./ActionIcon";
import { useDesign } from "./DesignContext";

// A year, so the choice outlives the browser session.
const MAX_AGE = 60 * 60 * 24 * 365;

/**
 * The header's design menu. Picking a design changes the look at once; the
 * server then renders the parts whose structure differs (the home of the
 * reading queue designs).
 */
export function DesignPicker() {
  const [picked, setPicked] = useState(useDesign());
  const [open, setOpen] = useState(false);
  const [switching, startSwitching] = useTransition();
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Close on a click outside or Escape, like the bell.
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (next: Design) => {
    setPicked(next);
    document.cookie = `${DESIGN_COOKIE}=${next}; path=/; max-age=${MAX_AGE}; samesite=lax`;
    const html = document.documentElement;
    const layout = layoutOf(next);
    html.dataset.design = next;
    if (layout === "current") delete html.dataset.layout;
    else html.dataset.layout = layout;
    startSwitching(() => router.refresh());
  };

  // A tap, a click, Enter or Space settles the choice and closes the menu;
  // arrow keys (whose synthetic click has detail 0) keep it open, so a
  // keyboard can step through the designs. Focus goes back to the button.
  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return (
    <div className="design-menu" ref={root}>
      <button
        ref={button}
        type="button"
        className="bell-button design-button"
        aria-label="Design"
        aria-expanded={open}
        aria-controls="design-panel"
        onClick={() => setOpen(!open)}
      >
        <ActionIcon name="design" className="bell-icon" />
      </button>
      {open ? (
        <fieldset id="design-panel" className="bell-panel design-panel" aria-busy={switching}>
          <legend>Design</legend>
          {designs.map((d) => (
            <label key={d.id} className="design-option">
              <input
                type="radio"
                name="design"
                value={d.id}
                checked={picked === d.id}
                onChange={() => pick(d.id)}
                onClick={(e) => {
                  if (e.detail > 0) close();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (picked !== d.id) pick(d.id);
                    close();
                  }
                }}
              />
              <span className="design-option-text">
                <span className="design-option-name">{d.label}</span>
                <span className="design-option-note">{d.note}</span>
              </span>
            </label>
          ))}
        </fieldset>
      ) : null}
    </div>
  );
}
