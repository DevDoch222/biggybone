"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** Current year read in the browser only; the prerendered HTML uses the build-time fallback. */
export function Year() {
  const year = useSyncExternalStore(noop, () => new Date().getFullYear(), () => 2026);
  return <span>{year}</span>;
}
