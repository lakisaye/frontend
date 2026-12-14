import type { ReactNode } from "react";

import { PageTransition } from "@/components/motion/PageTransition";

/** Recréé à chaque navigation : anime l'arrivée de la nouvelle page. */
export default function Template({ children }: { children: ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
