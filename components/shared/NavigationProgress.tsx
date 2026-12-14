"use client";

import type { ReactNode } from "react";
import { ProgressProvider } from "@bprogress/next/app";

/**
 * Barre de progression fine en haut de l'écran, déclenchée dès le clic sur un lien
 * (ou un `router.push` fait avec le `useRouter` de `@bprogress/next/app`).
 * Le délai évite un clignotement quand la page suivante est déjà préchargée.
 */
export function NavigationProgress({ children }: { children: ReactNode }) {
  return (
    <ProgressProvider
      height="3px"
      color="#1d4ed8"
      options={{ showSpinner: false }}
      delay={80}
      shallowRouting
    >
      {children}
    </ProgressProvider>
  );
}
