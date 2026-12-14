"use client";

import type { ReactNode } from "react";
import { LazyMotion, MotionConfig } from "motion/react";

const loadFeatures = () => import("./features").then((mod) => mod.default);

/**
 * Active motion en version allégée : seuls les composants `m.*` sont autorisés
 * (`strict`), et le moteur d'animation est chargé après le premier rendu.
 * `reducedMotion="user"` respecte le réglage « réduire les animations » du système.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
