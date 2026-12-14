"use client";

import { useEffect, type ReactNode } from "react";
import { m } from "motion/react";

/**
 * Passe à `true` après le premier affichage côté client.
 * Le premier rendu (HTML du serveur, puis hydratation) n'est pas animé :
 * le contenu reste visible immédiatement, sans écart d'hydratation.
 */
let hydrated = false;

/** Fondu et léger glissement vers le haut de la page qui arrive. */
export function PageTransition({ children }: { children: ReactNode }) {
  const animate = hydrated;

  useEffect(() => {
    hydrated = true;
  }, []);

  return (
    <m.div
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
    >
      {children}
    </m.div>
  );
}
