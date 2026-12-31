"use client";

import dynamic from "next/dynamic";

// The support form bundles zod and reCAPTCHA: load it only on the pages
// that render it. Still server-rendered.
export const FormAssistenza = dynamic(() =>
  import("./FormAssistenza").then((m) => m.FormAssistenza),
);
