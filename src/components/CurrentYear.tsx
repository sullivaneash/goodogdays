"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/**
 * The year in the footer. These pages are saved when the site is built, so the
 * built-in year goes stale every January. The browser corrects it after loading.
 */
export function CurrentYear({ builtIn }: { builtIn: number }) {
  return useSyncExternalStore(
    never,
    () => new Date().getFullYear(),
    () => builtIn,
  );
}
