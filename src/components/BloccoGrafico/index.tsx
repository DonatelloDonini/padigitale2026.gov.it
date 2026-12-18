"use client";

import dynamic from "next/dynamic";

// Charts pull in dataviz-components (echarts, zrender, OpenLayers, ...),
// about half of the site's client JavaScript: load them only on the pages
// that render a chart. Still server-rendered.
export const BloccoGrafico = dynamic(() =>
  import("./BloccoGrafico").then((m) => m.BloccoGrafico),
);
