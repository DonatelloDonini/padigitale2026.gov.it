"use client";

import dynamic from "next/dynamic";

// The form bundles zod and the captcha widget: load it only on the pages
// that render it. Still server-rendered.
export const FormTo = dynamic(() => import("./FormTo").then((m) => m.FormTo));
