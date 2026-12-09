"use client";

import dynamic from "next/dynamic";

// Leaflet touches `window`, so the maps only render in the browser.
const Loading = () => (
  <div className="flex h-full w-full items-center justify-center bg-teal-50 text-sm text-muted">Loading map…</div>
);

export const PinMap = dynamic(() => import("./leaflet-maps").then((m) => m.PinMap), { ssr: false, loading: Loading });
export const LayerMap = dynamic(() => import("./leaflet-maps").then((m) => m.LayerMap), { ssr: false, loading: Loading });
