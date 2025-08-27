// Pure, safe ref combiner. No setState. Defers function refs to a microtask.
import { MutableRefObject, Ref } from "react";

export function composeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  let lastNode: T | null = null;

  return (node: T | null) => {
    // Avoid bouncing the same node repeatedly
    if (lastNode === node) return;
    lastNode = node;

    for (const r of refs) {
      if (!r) continue;

      if (typeof r === "function") {
        // Defer calling function refs so they don't run in the commit phase
        Promise.resolve().then(() => r(node));
      } else {
        (r as MutableRefObject<T | null>).current = node;
      }
    }
  };
}
