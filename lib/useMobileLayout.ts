"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(max-width: 639px), (any-pointer: coarse)";

function subscribe(callback: () => void): () => void {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getSnapshot(): boolean {
  return window.matchMedia(QUERY).matches;
}

function getServerSnapshot(): boolean {
  // Start with readable content before the device capabilities are known.
  return true;
}

/** Use lightweight reveals for touch devices, including landscape phones. */
export function useMobileLayout(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
