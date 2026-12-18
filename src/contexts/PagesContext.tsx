"use client";

import { createContext, useContext, useMemo } from "react";
import type { LayoutContextQuery } from "@/graphql/generated";

interface PagesContextType {
  news: Pick<LayoutContextQuery, "allNews">;
  guidelines: Pick<LayoutContextQuery, "allGuidelines">;
  enteBeneficiarios: Pick<LayoutContextQuery, "allEnteBeneficiarios">;
  entePromotores: Pick<LayoutContextQuery, "allEntePromotores">;
  misuras: Pick<LayoutContextQuery, "allMisuras">;
  updates: Pick<LayoutContextQuery, "allUpdates">;
}

export const PagesContext = createContext<PagesContextType | null>(null);

export function usePages() {
  const context = useContext(PagesContext);
  if (!context) {
    throw new Error(
      "usePages deve essere usato all'interno di un PagesProvider",
    );
  }
  return context;
}

interface PagesProviderProps {
  children: React.ReactNode;
  data: LayoutContextQuery;
}

export function PagesProvider({ children, data }: PagesProviderProps) {
  const value = useMemo<PagesContextType>(
    () => ({
      news: { allNews: data.allNews },
      guidelines: { allGuidelines: data.allGuidelines },
      enteBeneficiarios: { allEnteBeneficiarios: data.allEnteBeneficiarios },
      entePromotores: { allEntePromotores: data.allEntePromotores },
      misuras: { allMisuras: data.allMisuras },
      updates: { allUpdates: data.allUpdates },
    }),
    [data],
  );
  return (
    <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
  );
}
