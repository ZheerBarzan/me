import { useSyncExternalStore } from "react";
import { useReducedMotion } from "motion/react";

const subscribe = () => () => {};

// Motion owns the preference. During hydration, use the same initial state
// as the server so React can attach to the existing markup and inline styles.
export function useHydratedReducedMotion() {
  const reduce = useReducedMotion();
  return useSyncExternalStore(subscribe, () => Boolean(reduce), () => false);
}
