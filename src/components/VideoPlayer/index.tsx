"use client";

import dynamic from "next/dynamic";

// The Bootstrap Italia video player bundles video.js and its streaming
// dependencies: load it only on the pages that render a video. Still
// server-rendered.
export const VideoPlayer = dynamic(() =>
  import("./VideoPlayer").then((m) => m.VideoPlayer),
);
