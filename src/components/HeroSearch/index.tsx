"use client";

import dynamic from "next/dynamic";

// The search hero bundles Algolia InstantSearch: load it only on the
// pages that render it. Still server-rendered.
export const HeroSearch = dynamic(() =>
  import("./HeroSearch").then((m) => m.HeroSearch),
);
