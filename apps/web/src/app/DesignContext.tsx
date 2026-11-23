"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { Design } from "@/config/design";

const DesignContext = createContext<Design>("current");

/** Gives client components the design the server rendered. */
export function DesignProvider({ design, children }: { design: Design; children: ReactNode }) {
  return <DesignContext.Provider value={design}>{children}</DesignContext.Provider>;
}

export function useDesign(): Design {
  return useContext(DesignContext);
}
