"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type CSSProperties } from "react";

import { DESIGN_COOKIE, designs, layoutOf, type Design } from "@/config/design";

import { ActionIcon } from "./ActionIcon";
import { useDesign } from "./DesignContext";

// A year, so the choice outlives the browser session.
const MAX_AGE = 60 * 60 * 24 * 365;

/**
 * The header's design menu. Picking a design changes the look at once; the
 * server then renders the parts whose structure differs (the home of the
 * reading queue designs).
 *
 * The panel is a modal dialog, so the browser draws it in its top layer,
 * above everything on the page whatever its stacking (Safari on iOS paints
 * the folders' 3D sheets over positioned elements), and a tap outside it
 * only closes it instead of reaching the page beneath. Escape closes it too.
 * On a phone it rises from the bottom.
 */
export function DesignPicker() {
  const [picked, setPicked] = useState(useDesign());
  const [open, setOpen] = useState(false);
  const [switching, startSwitching] = useTransition();
  const router = useRouter();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDialogElement>(null);
  // How the last choice was made: a pointer settles it at once, the keyboard
  // may still be stepping through the designs with the arrow keys.
  const via = useRef<"pointer" | "key">("key");

  // Open the panel under the button (the phone layout ignores the position
  // and docks it at the bottom), with focus on the chosen design.
  const show = () => {
    const r = button.current?.getBoundingClientRect();
    const dialog = panel.current;
    if (!r || !dialog) return;
    dialog.style.setProperty("--panel-top", `${Math.round(r.bottom + 8)}px`);
    dialog.style.setProperty("--panel-right", `${Math.round(window.innerWidth - r.right)}px`);
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>("input:checked")?.focus();
    setOpen(true);
  };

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

  // A tap, a click, Enter or Space settles the choice and closes the menu
  // (the page restyles behind it as it leaves); arrow keys keep it open, so
  // a keyboard can step through the designs. Closing gives focus back to the
  // button.
  const close = () => panel.current?.close();

  return (
    <div className="design-menu">
      <button
        ref={button}
        type="button"
        className="bell-button design-button"
        aria-label="Design"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="design-panel"
        onClick={show}
      >
        <ActionIcon name="design" className="bell-icon" />
      </button>
      {/* A click whose target is the dialog itself landed on its backdrop. */}
      <dialog
        ref={panel}
        id="design-panel"
        className="bell-panel design-panel"
        aria-label="Design"
        onClose={() => setOpen(false)}
        onPointerDown={() => (via.current = "pointer")}
        onKeyDown={() => (via.current = "key")}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        <fieldset className="design-fieldset" aria-busy={switching}>
          <legend>Design</legend>
          {designs.map((d) => (
            <label key={d.id} className="design-option">
              <input
                type="radio"
                name="design"
                value={d.id}
                checked={picked === d.id}
                className="visually-hidden"
                onChange={() => {
                  pick(d.id);
                  if (via.current === "pointer") close();
                }}
                onClick={() => {
                  if (via.current === "pointer") close();
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    if (picked !== d.id) pick(d.id);
                    close();
                  }
                }}
              />
              <span
                className="design-swatch"
                aria-hidden="true"
                style={{ "--sw-a": d.swatch[0], "--sw-b": d.swatch[1], "--sw-c": d.swatch[2] } as CSSProperties}
              />
              <span className="design-option-text">
                <span className="design-option-name">{d.label}</span>
                <span className="design-option-note">{d.note}</span>
              </span>
              <ActionIcon name="save" className="design-check" />
            </label>
          ))}
        </fieldset>
      </dialog>
    </div>
  );
}
