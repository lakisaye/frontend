"use client";

import { createContext, useContext } from "react";

/**
 * Pied de page du tiroir d'édition (`Drawer`) : les actions d'un formulaire
 * (`FormActions`) s'y affichent plutôt qu'à la fin du contenu défilant.
 */
export const DrawerFooterContext = createContext<HTMLElement | null>(null);

export function useDrawerFooter() {
    return useContext(DrawerFooterContext);
}
