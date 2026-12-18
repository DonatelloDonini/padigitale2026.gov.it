"use client";

import { createContext, useContext } from "react";
import type { BreadcrumbItem } from "@/lib/breadcrumbs";

const BreadcrumbsContext = createContext<BreadcrumbItem[]>([]);

export const BreadcrumbsProvider = BreadcrumbsContext.Provider;

export function useBreadcrumbs() {
  return useContext(BreadcrumbsContext);
}
