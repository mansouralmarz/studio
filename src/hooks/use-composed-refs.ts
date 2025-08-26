
"use client";

import type { Ref } from "react";
import { useMemo } from "react";
import { composeRefs } from "@/lib/compose-refs";

export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined>) {
  // Memoize so the callback is stable across renders
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => composeRefs<T>(...refs), refs);
}
