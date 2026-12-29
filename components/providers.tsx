"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { ShapeProvider } from "@/lib/shape-context";
import { SizeProvider } from "@/lib/size-context";

export function Providers({ children }: { children: ReactNode }) {
  // The site imports icons directly, so it doesn't need the full icon registry.
  return (
    <MotionConfig reducedMotion="user">
      <ShapeProvider>
        <SizeProvider>{children}</SizeProvider>
      </ShapeProvider>
    </MotionConfig>
  );
}
