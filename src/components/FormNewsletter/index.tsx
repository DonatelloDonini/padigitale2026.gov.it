"use client";

import dynamic from "next/dynamic";

// The newsletter form bundles zod: load it only on the pages that render
// it. Still server-rendered.
export const FormNewsletter = dynamic(() =>
  import("./FormNewsletter").then((m) => m.FormNewsletter),
);
