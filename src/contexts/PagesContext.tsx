"use client";

import { createContext, useContext } from "react";
import type { BlockData } from "@/lib/blockData";

const PagesContext = createContext<BlockData | null>(null);

export const PagesProvider = PagesContext.Provider;

export function usePages() {
  const context = useContext(PagesContext);
  if (!context) {
    throw new Error(
      "usePages deve essere usato all'interno di un PagesProvider",
    );
  }
  return context;
}
