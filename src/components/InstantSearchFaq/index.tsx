"use client";

import dynamic from "next/dynamic";

// The FAQ search bundles Algolia InstantSearch: load it only on the pages
// that render it. Still server-rendered.
export const InstantSearchFaq = dynamic(() =>
  import("./InstantSearchFaq").then((m) => m.InstantSearchFaq),
);
