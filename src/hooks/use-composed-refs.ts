"use client";

import { Ref, useMemo } from "react";
import { composeRefs } from "@/lib/compose-refs";

// Memoize the composed ref so identity is stable across renders.
// IMPORTANT: do NOT put the returned function or non-stable objects in deps.
export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined>) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => composeRefs<T>(...refs), refs);
}
